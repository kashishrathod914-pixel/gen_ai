import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { CATEGORY_OPTIONS } from "@/components/shop/FilterPanel";

const BLANK = {
  name: "",
  slug: "",
  brand: "Nexora Atelier",
  category: "Fashion",
  description: "",
  highlights: "",
  price: "",
  original_price: "",
  stock: "",
  rating: 4.5,
  review_count: 0,
  colors: "",
  sizes: "",
  tags: "",
  image: "",
  is_active: true,
};

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function ProductFormDialog({ open, onOpenChange, product, onSaved }) {
  const [form, setForm] = useState(BLANK);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (product) {
      setForm({
        ...BLANK,
        ...product,
        highlights: (product.highlights || []).join(", "),
        colors: (product.colors || []).join(", "),
        sizes: (product.sizes || []).join(", "),
        tags: (product.tags || []).join(", "),
        image: product.images?.[0] || "",
      });
    } else {
      setForm(BLANK);
    }
  }, [open, product]);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const upload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      set("image", file_url);
      toast.success("Image uploaded");
    } catch {
      toast.error("Upload failed — try a smaller image");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.price) {
      toast.error("A name and price are required");
      return;
    }
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim() || slugify(form.name),
      brand: form.brand.trim(),
      category: form.category,
      description: form.description.trim(),
      highlights: form.highlights.split(",").map((v) => v.trim()).filter(Boolean),
      price: Number(form.price),
      original_price: Number(form.original_price || form.price),
      stock: Number(form.stock || 0),
      rating: Number(form.rating || 0),
      review_count: Number(form.review_count || 0),
      colors: form.colors.split(",").map((v) => v.trim()).filter(Boolean),
      sizes: form.sizes.split(",").map((v) => v.trim()).filter(Boolean),
      tags: form.tags.split(",").map((v) => v.trim()).filter(Boolean),
      images: form.image ? [form.image] : [],
      is_active: !!form.is_active,
    };
    try {
      if (product) await base44.entities.Product.update(product.id, payload);
      else await base44.entities.Product.create(payload);
      toast.success(product ? "Product updated" : "Product added");
      onOpenChange(false);
      onSaved();
    } catch {
      toast.error("We could not save that product");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto rounded-[26px] border-border bg-background p-6">
        <DialogTitle className="font-display text-2xl">
          {product ? "Edit product" : "Add product"}
        </DialogTitle>

        <form onSubmit={submit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Product name" value={form.name} onChange={(v) => set("name", v)} required />
            <Field label="Slug (auto)" value={form.slug} onChange={(v) => set("slug", v)} placeholder={slugify(form.name)} />
            <Field label="Brand" value={form.brand} onChange={(v) => set("brand", v)} />
            <label className="block">
              <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Category</span>
              <select
                value={form.category}
                onChange={(e) => set("category", e.target.value)}
                className="mt-1.5 h-12 w-full rounded-2xl border border-border bg-background px-4 text-sm outline-none focus:border-accent"
              >
                {CATEGORY_OPTIONS.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </label>
            <Field label="Selling price (₹)" type="number" value={form.price} onChange={(v) => set("price", v)} required />
            <Field label="Original price (₹)" type="number" value={form.original_price} onChange={(v) => set("original_price", v)} />
            <Field label="Stock" type="number" value={form.stock} onChange={(v) => set("stock", v)} />
            <Field label="Rating (0-5)" type="number" value={form.rating} onChange={(v) => set("rating", v)} />
            <Field label="Review count" type="number" value={form.review_count} onChange={(v) => set("review_count", v)} />
            <Field label="Sizes (comma separated)" value={form.sizes} onChange={(v) => set("sizes", v)} placeholder="S, M, L" />
            <Field label="Colours (comma separated)" value={form.colors} onChange={(v) => set("colors", v)} placeholder="Ivory, Champagne" />
            <Field label="Tags (trending, bestseller, new)" value={form.tags} onChange={(v) => set("tags", v)} className="sm:col-span-2" />
          </div>

          <label className="block">
            <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Description</span>
            <textarea
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              rows={3}
              className="mt-1.5 w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-accent"
            />
          </label>

          <Field label="Highlights (comma separated)" value={form.highlights} onChange={(v) => set("highlights", v)} />

          <div>
            <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Product image</span>
            <div className="mt-2 flex items-center gap-4">
              <div className="h-24 w-20 overflow-hidden rounded-xl surface-cream">
                {form.image ? (
                  <Image src={form.image} alt="Product preview" className="h-full w-full object-cover" />
                ) : null}
              </div>
              <label className="flex h-11 cursor-pointer items-center gap-2 rounded-full border border-border px-5 text-[11px] uppercase tracking-[0.14em] hover:border-primary">
                <Upload className="h-4 w-4" />
                {uploading ? "Uploading…" : "Upload image"}
                <input type="file" accept="image/*" onChange={upload} className="hidden" />
              </label>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={!!form.is_active}
              onChange={(e) => set("is_active", e.target.checked)}
              className="accent-[#2C1E14]"
            />
            Visible in the store
          </label>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="h-12 rounded-full bg-primary px-7 text-[11px] uppercase tracking-[0.16em] text-primary-foreground disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save product"}
            </button>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="h-12 rounded-full border border-border px-7 text-[11px] uppercase tracking-[0.16em]"
            >
              Cancel
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, value, onChange, type = "text", required, placeholder, className }) {
  return (
    <label className={`block ${className || ""}`}>
      <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</span>
      <input
        type={type}
        value={value ?? ""}
        required={required}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 h-12 w-full rounded-2xl border border-border bg-background px-4 text-sm outline-none focus:border-accent"
      />
    </label>
  );
}