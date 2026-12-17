import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";

export const Route = createFileRoute("/_authed/admin/categories")({
  component: AdminCategories,
});

const slugify = (value) =>
  value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: "", tagline: "", image: "" });
  const [saving, setSaving] = useState(false);

  const load = () =>
    base44.entities.Category.list({ sort: "display_order" })
      .then((list) => setCategories(Array.isArray(list) ? list : list.items || []))
      .catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const add = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      await base44.entities.Category.create({
        name: form.name.trim(),
        slug: slugify(form.name),
        tagline: form.tagline.trim(),
        image: form.image.trim(),
        display_order: categories.length,
      });
      toast.success("Category added");
      setForm({ name: "", tagline: "", image: "" });
      await load();
    } catch {
      toast.error("We could not add that category");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (category) => {
    if (!window.confirm(`Delete the ${category.name} category? Products stay in the catalog.`)) return;
    await base44.entities.Category.delete(category.id);
    toast.success("Category removed");
    await load();
  };

  return (
    <div className="space-y-5">
      <p className="font-display text-xl">Categories</p>

      <form onSubmit={add} className="rounded-[22px] border border-border bg-card p-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Category name"
            required
            className="h-11 rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-accent"
          />
          <input
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            placeholder="Tagline"
            className="h-11 rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-accent"
          />
          <input
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            placeholder="Image URL"
            className="h-11 rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-accent"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="mt-3 flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-[11px] uppercase tracking-[0.14em] text-primary-foreground disabled:opacity-60"
        >
          <Plus className="h-4 w-4" /> Add category
        </button>
      </form>

      <div className="grid gap-3 sm:grid-cols-2">
        {categories.map((category) => (
          <div key={category.id} className="flex items-center gap-3 rounded-[20px] border border-border/70 bg-card p-4">
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg surface-cream">
              <Image src={category.image} alt={category.name} className="h-full w-full object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{category.name}</p>
              <p className="truncate text-[11px] text-muted-foreground">{category.tagline}</p>
            </div>
            <button
              type="button"
              aria-label={`Delete ${category.name}`}
              onClick={() => remove(category)}
              className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}