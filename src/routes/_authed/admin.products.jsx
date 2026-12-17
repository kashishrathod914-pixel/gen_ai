import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import ProductFormDialog from "@/components/admin/ProductFormDialog";
import { inr } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/products")({
  component: AdminProducts,
});

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () =>
    base44.entities.Product.list({ sort: "-created_date", limit: 200 })
      .then((list) => setProducts(Array.isArray(list) ? list : list.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const remove = async (product) => {
    if (!window.confirm(`Delete ${product.name}? This cannot be undone.`)) return;
    await base44.entities.Product.delete(product.id);
    toast.success("Product deleted");
    await load();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="font-display text-xl">Products ({products.length})</p>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
          className="flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-[11px] uppercase tracking-[0.14em] text-primary-foreground"
        >
          <Plus className="h-4 w-4" /> Add product
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading products…</p>
      ) : (
        <div className="overflow-hidden rounded-[22px] border border-border/70 bg-card">
          <div className="divide-y divide-border">
            {products.map((product) => (
              <div key={product.id} className="flex items-center gap-4 p-4">
                <div className="h-16 w-14 shrink-0 overflow-hidden rounded-lg surface-cream">
                  <Image src={product.images?.[0]} alt={product.name} className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{product.name}</p>
                  <p className="mt-0.5 text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                    {product.category} · {product.brand}
                  </p>
                </div>
                <div className="hidden text-right sm:block">
                  <p className="text-sm">{inr(product.price)}</p>
                  <p className="text-[11px] text-muted-foreground">Stock {product.stock}</p>
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    aria-label="Edit product"
                    onClick={() => {
                      setEditing(product);
                      setOpen(true);
                    }}
                    className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-secondary"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete product"
                    onClick={() => remove(product)}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ProductFormDialog open={open} onOpenChange={setOpen} product={editing} onSaved={load} />
    </div>
  );
}