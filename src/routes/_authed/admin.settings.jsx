import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";

export const Route = createFileRoute("/_authed/admin/settings")({
  component: AdminSettings,
});

function AdminSettings() {
  const [setting, setSetting] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    base44.entities.StoreSetting.list({ limit: 1 })
      .then((page) => {
        const items = Array.isArray(page) ? page : page.items || [];
        setSetting(
          items[0] || {
            free_shipping_threshold: 1999,
            shipping_fee: 99,
            store_name: "NEXORA",
            support_email: "care@nexora.shop",
            support_phone: "+91 90000 12345",
            cod_enabled: true,
            online_payment_enabled: false,
          }
        );
      })
      .catch(() => {});
  }, []);

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        free_shipping_threshold: Number(setting.free_shipping_threshold),
        shipping_fee: Number(setting.shipping_fee),
        store_name: setting.store_name,
        support_email: setting.support_email,
        support_phone: setting.support_phone,
        cod_enabled: !!setting.cod_enabled,
        online_payment_enabled: !!setting.online_payment_enabled,
      };
      if (setting.id) await base44.entities.StoreSetting.update(setting.id, payload);
      else await base44.entities.StoreSetting.create(payload);
      toast.success("Store settings saved");
    } catch {
      toast.error("We could not save those settings");
    } finally {
      setSaving(false);
    }
  };

  if (!setting) return <p className="text-sm text-muted-foreground">Loading settings…</p>;

  return (
    <div className="space-y-5">
      <p className="font-display text-xl">Store settings</p>
      <form onSubmit={save} className="rounded-[22px] border border-border bg-card p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            ["free_shipping_threshold", "Free shipping above (₹)"],
            ["shipping_fee", "Delivery charge (₹)"],
            ["store_name", "Store name"],
            ["support_email", "Support email"],
            ["support_phone", "Support phone"],
          ].map(([key, label]) => (
            <label key={key} className="block">
              <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                {label}
              </span>
              <input
                value={setting[key] ?? ""}
                onChange={(e) => setSetting({ ...setting, [key]: e.target.value })}
                className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-accent"
              />
            </label>
          ))}
        </div>

        <div className="mt-5 space-y-3">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={!!setting.cod_enabled}
              onChange={(e) => setSetting({ ...setting, cod_enabled: e.target.checked })}
              className="accent-[#2C1E14]"
            />
            Cash on Delivery enabled
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={!!setting.online_payment_enabled}
              onChange={(e) => setSetting({ ...setting, online_payment_enabled: e.target.checked })}
              className="accent-[#2C1E14]"
            />
            Online payments enabled (only after a gateway is connected)
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="mt-6 h-12 rounded-full bg-primary px-7 text-[11px] uppercase tracking-[0.16em] text-primary-foreground disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save settings"}
        </button>
      </form>
    </div>
  );
}