import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

export const Route = createFileRoute("/_authed/account/addresses")({
  component: AddressesPage,
});

const EMPTY = {
  full_name: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  pincode: "",
  is_default: false,
};

function AddressesPage() {
  const [addresses, setAddresses] = useState([]);
  const [form, setForm] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () =>
    base44.entities.Address.list({ sort: "-created_date", limit: 50 })
      .then((list) => setAddresses(Array.isArray(list) ? list : list.items || []))
      .catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const save = async (event) => {
    event.preventDefault();
    if (!/^\d{6}$/.test(form.pincode)) {
      toast.error("Enter a valid 6-digit PIN code");
      return;
    }
    setSaving(true);
    try {
      if (form.is_default) {
        await Promise.all(
          addresses
            .filter((item) => item.is_default)
            .map((item) => base44.entities.Address.update(item.id, { is_default: false }))
        );
      }
      if (editingId) await base44.entities.Address.update(editingId, form);
      else await base44.entities.Address.create(form);
      toast.success("Address saved");
      setForm(null);
      setEditingId(null);
      await load();
    } catch {
      toast.error("We could not save that address");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    await base44.entities.Address.delete(id);
    toast.success("Address removed");
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="font-display text-xl">Saved addresses</p>
        {!form && (
          <button
            type="button"
            onClick={() => {
              setForm(EMPTY);
              setEditingId(null);
            }}
            className="flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-[11px] uppercase tracking-[0.14em] text-primary-foreground"
          >
            <Plus className="h-4 w-4" /> Add address
          </button>
        )}
      </div>

      {form && (
        <form onSubmit={save} className="rounded-[26px] border border-border bg-card p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["full_name", "Recipient name"],
              ["phone", "Phone"],
              ["line1", "Address line 1"],
              ["line2", "Address line 2"],
              ["city", "City"],
              ["state", "State"],
              ["pincode", "PIN code"],
            ].map(([key, label]) => (
              <label key={key} className={key === "line1" || key === "line2" ? "sm:col-span-2" : ""}>
                <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  {label}
                </span>
                <input
                  value={form[key] || ""}
                  required={key !== "line2"}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="mt-1.5 h-12 w-full rounded-2xl border border-border bg-background px-4 text-sm outline-none focus:border-accent"
                />
              </label>
            ))}
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={!!form.is_default}
              onChange={(e) => setForm({ ...form, is_default: e.target.checked })}
              className="accent-[#2C1E14]"
            />
            Make this my default delivery address
          </label>
          <div className="mt-5 flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="h-11 rounded-full bg-primary px-6 text-[11px] uppercase tracking-[0.14em] text-primary-foreground disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save address"}
            </button>
            <button
              type="button"
              onClick={() => {
                setForm(null);
                setEditingId(null);
              }}
              className="h-11 rounded-full border border-border px-6 text-[11px] uppercase tracking-[0.14em]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {addresses.length === 0 ? (
        <p className="rounded-[26px] border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          No addresses saved yet.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((item) => (
            <div key={item.id} className="rounded-[24px] border border-border/70 bg-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium">
                    {item.full_name}
                    {item.is_default && (
                      <span className="ml-2 rounded-full bg-accent/20 px-2 py-0.5 text-[9px] uppercase tracking-[0.12em]">
                        Default
                      </span>
                    )}
                  </p>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                    {item.line1}
                    {item.line2 ? `, ${item.line2}` : ""}
                    <br />
                    {item.city}, {item.state} {item.pincode}
                    <br />
                    {item.phone}
                  </p>
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    aria-label="Edit address"
                    onClick={() => {
                      setForm(item);
                      setEditingId(item.id);
                    }}
                    className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-secondary"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete address"
                    onClick={() => remove(item.id)}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}