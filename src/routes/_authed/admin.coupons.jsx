import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { inr } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/coupons")({
  component: AdminCoupons,
});

const BLANK = {
  code: "",
  description: "",
  type: "percent",
  value: "",
  min_order: 0,
  max_discount: 0,
  usage_limit: 0,
};

function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState(BLANK);
  const [saving, setSaving] = useState(false);

  const load = () =>
    base44.entities.Coupon.list({ sort: "-created_date", limit: 50 })
      .then((list) => setCoupons(Array.isArray(list) ? list : list.items || []))
      .catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const add = async (event) => {
    event.preventDefault();
    if (!form.code.trim() || !form.value) return;
    setSaving(true);
    try {
      await base44.entities.Coupon.create({
        code: form.code.trim().toUpperCase(),
        description: form.description.trim(),
        type: form.type,
        value: Number(form.value),
        min_order: Number(form.min_order || 0),
        max_discount: Number(form.max_discount || 0),
        usage_limit: Number(form.usage_limit || 0),
        used_count: 0,
        active: true,
      });
      toast.success("Coupon created");
      setForm(BLANK);
      await load();
    } catch {
      toast.error("We could not create that coupon");
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (coupon) => {
    await base44.entities.Coupon.update(coupon.id, { active: !coupon.active });
    await load();
  };

  const remove = async (coupon) => {
    if (!window.confirm(`Delete coupon ${coupon.code}?`)) return;
    await base44.entities.Coupon.delete(coupon.id);
    toast.success("Coupon deleted");
    await load();
  };

  return (
    <div className="space-y-5">
      <p className="font-display text-xl">Discounts & coupons</p>

      <form onSubmit={add} className="rounded-[22px] border border-border bg-card p-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
            placeholder="CODE"
            required
            className="h-11 rounded-xl border border-border bg-background px-4 text-sm uppercase outline-none focus:border-accent"
          />
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="h-11 rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-accent"
          >
            <option value="percent">Percent off</option>
            <option value="flat">Flat amount off</option>
          </select>
          <input
            type="number"
            value={form.value}
            onChange={(e) => setForm({ ...form, value: e.target.value })}
            placeholder={form.type === "percent" ? "Value %" : "Value ₹"}
            required
            className="h-11 rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-accent"
          />
          <input
            type="number"
            value={form.min_order}
            onChange={(e) => setForm({ ...form, min_order: e.target.value })}
            placeholder="Min order ₹"
            className="h-11 rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-accent"
          />
          <input
            type="number"
            value={form.max_discount}
            onChange={(e) => setForm({ ...form, max_discount: e.target.value })}
            placeholder="Max discount ₹ (0 = none)"
            className="h-11 rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-accent"
          />
          <input
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Description"
            className="h-11 rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-accent"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="mt-3 flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-[11px] uppercase tracking-[0.14em] text-primary-foreground disabled:opacity-60"
        >
          <Plus className="h-4 w-4" /> Create coupon
        </button>
      </form>

      <div className="overflow-hidden rounded-[22px] border border-border/70 bg-card">
        <div className="divide-y divide-border">
          {coupons.map((coupon) => (
            <div key={coupon.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="text-sm font-medium">{coupon.code}</p>
                <p className="text-[11px] text-muted-foreground">
                  {coupon.type === "percent" ? `${coupon.value}% off` : `${inr(coupon.value)} off`}
                  {coupon.min_order > 0 ? ` · min ${inr(coupon.min_order)}` : ""} · used{" "}
                  {coupon.used_count || 0}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggle(coupon)}
                  className={`h-9 rounded-full border px-4 text-[10px] uppercase tracking-[0.12em] ${
                    coupon.active
                      ? "border-[#5B6D5B]/40 text-[#4A5B4A]"
                      : "border-border text-muted-foreground"
                  }`}
                >
                  {coupon.active ? "Active" : "Paused"}
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${coupon.code}`}
                  onClick={() => remove(coupon)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}