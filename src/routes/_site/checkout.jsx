import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Check, Truck, Lock } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/AuthContext";
import { validateCoupon, placeOrder } from "@/lib/server-fns";
import { inr } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_site/checkout")({
  validateSearch: (search) => ({
    coupon: typeof search.coupon === "string" ? search.coupon : undefined,
  }),
  head: () => ({ meta: [{ title: "Checkout — NEXORA" }] }),
  component: CheckoutPage,
});

const EMPTY_ADDRESS = {
  full_name: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  pincode: "",
};

function CheckoutPage() {
  const { cart, subtotal, settings, refresh, loading } = useStore();
  const { user, isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const runValidate = useServerFn(validateCoupon);
  const runPlaceOrder = useServerFn(placeOrder);

  const [form, setForm] = useState({ name: "", email: "", phone: "", notes: "" });
  const [address, setAddress] = useState(EMPTY_ADDRESS);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("new");
  const [coupon, setCoupon] = useState(search.coupon || "");
  const [discount, setDiscount] = useState(0);
  const [couponMessage, setCouponMessage] = useState("");
  const [payment, setPayment] = useState("COD");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      ...prev,
      name: prev.name || user.full_name || "",
      email: prev.email || user.email || "",
    }));
  }, [user]);

  useEffect(() => {
    if (!isAuthenticated) return;
    base44.entities.Address.list({ sort: "-created_date", limit: 20 })
      .then((list) => {
        const items = Array.isArray(list) ? list : list.items || [];
        setSavedAddresses(items);
        const preferred = items.find((item) => item.is_default) || items[0];
        if (preferred) {
          setSelectedAddressId(preferred.id);
          setAddress({
            full_name: preferred.full_name,
            phone: preferred.phone,
            line1: preferred.line1,
            line2: preferred.line2 || "",
            city: preferred.city,
            state: preferred.state,
            pincode: preferred.pincode,
          });
          setForm((prev) => ({ ...prev, phone: prev.phone || preferred.phone }));
        }
      })
      .catch(() => {});
  }, [isAuthenticated]);

  useEffect(() => {
    if (!coupon.trim() || !subtotal) return;
    let active = true;
    runValidate({ data: { code: coupon.trim(), subtotal } })
      .then((res) => {
        if (!active) return;
        setDiscount(res.valid ? res.discount : 0);
        setCouponMessage(res.message);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [coupon, subtotal]);

  const shipping = subtotal - discount >= settings.free_shipping_threshold ? 0 : settings.shipping_fee;
  const total = Math.max(0, subtotal - discount + shipping);

  const chooseAddress = (item) => {
    setSelectedAddressId(item.id);
    setAddress({
      full_name: item.full_name,
      phone: item.phone,
      line1: item.line1,
      line2: item.line2 || "",
      city: item.city,
      state: item.state,
      pincode: item.pincode,
    });
    setForm((prev) => ({ ...prev, phone: item.phone }));
  };

  const update = (key, value) => setAddress((prev) => ({ ...prev, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    const digits = form.phone.replace(/\D/g, "");
    if (digits.length < 10) {
      toast.error("Enter a valid 10-digit mobile number");
      return;
    }
    if (!/^\d{6}$/.test(address.pincode)) {
      toast.error("Enter a valid 6-digit PIN code");
      return;
    }
    setSaving(true);
    try {
      const order = await runPlaceOrder({
        data: {
          items: cart.map((item) => ({
            product_id: item.product_id,
            quantity: item.quantity,
            size: item.size || undefined,
          })),
          coupon_code: coupon.trim() || undefined,
          payment_method: payment,
          customer_name: form.name.trim(),
          email: form.email.trim(),
          phone: digits,
          address: { ...address, phone: digits },
          notes: form.notes.trim() || undefined,
        },
      });
      await refresh();
      toast.success("Order placed");
      navigate({ to: "/order/$orderId", params: { orderId: order.id } });
    } catch (error) {
      toast.error(error?.message || "We could not place your order. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (isLoadingAuth || loading) {
    return (
      <div className="container-x py-24 text-center text-sm text-muted-foreground">
        Preparing checkout…
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="container-x py-24 text-center">
        <h1 className="display-title text-4xl">Sign in to check out</h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
          Your bag is saved to your account so you can pick up where you left off.
        </p>
        <button
          type="button"
          onClick={() => navigateToLogin()}
          className="mt-8 h-12 rounded-full bg-primary px-8 text-[11px] uppercase tracking-[0.16em] text-primary-foreground"
        >
          Sign in
        </button>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="container-x py-24 text-center">
        <h1 className="display-title text-4xl">Nothing to check out</h1>
        <p className="mt-3 text-sm text-muted-foreground">Your cart is empty right now.</p>
        <Link
          to="/shop"
          className="mt-8 inline-flex h-12 items-center rounded-full bg-primary px-8 text-[11px] uppercase tracking-[0.16em] text-primary-foreground"
        >
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="container-x py-12">
      <div className="mx-auto max-w-3xl text-center">
        <p className="eyebrow">Secure checkout</p>
        <h1 className="display-title mt-3 text-[clamp(2rem,4vw,3rem)]">Almost yours</h1>
      </div>

      <form onSubmit={submit} className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-8">
          <section className="rounded-[26px] border border-border/70 bg-card p-6">
            <p className="font-display text-xl">Contact details</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Full name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required />
              <Field label="Email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} required />
              <Field
                label="Mobile number"
                value={form.phone}
                onChange={(v) => setForm({ ...form, phone: v })}
                required
              />
            </div>
          </section>

          <section className="rounded-[26px] border border-border/70 bg-card p-6">
            <div className="flex items-center justify-between">
              <p className="font-display text-xl">Delivery address</p>
              <Truck className="h-5 w-5 text-accent" />
            </div>

            {savedAddresses.length > 0 && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {savedAddresses.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => chooseAddress(item)}
                    className={cn(
                      "rounded-2xl border p-4 text-left text-[13px] leading-relaxed transition-colors",
                      selectedAddressId === item.id
                        ? "border-accent bg-accent/5"
                        : "border-border hover:border-primary/40"
                    )}
                  >
                    <span className="flex items-center gap-2 font-medium">
                      {item.full_name}
                      {selectedAddressId === item.id && <Check className="h-3.5 w-3.5 text-accent" />}
                    </span>
                    <span className="mt-1 block text-muted-foreground">
                      {item.line1}, {item.city} {item.pincode}
                    </span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAddressId("new");
                    setAddress(EMPTY_ADDRESS);
                  }}
                  className={cn(
                    "rounded-2xl border border-dashed p-4 text-left text-[13px] transition-colors",
                    selectedAddressId === "new"
                      ? "border-accent text-foreground"
                      : "border-border text-muted-foreground hover:border-primary/40"
                  )}
                >
                  + Use a new address
                </button>
              </div>
            )}

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Recipient name" value={address.full_name} onChange={(v) => update("full_name", v)} required />
              <Field label="Phone" value={address.phone} onChange={(v) => update("phone", v)} required />
              <Field label="Address line 1" value={address.line1} onChange={(v) => update("line1", v)} required className="sm:col-span-2" />
              <Field label="Address line 2 (optional)" value={address.line2} onChange={(v) => update("line2", v)} className="sm:col-span-2" />
              <Field label="City" value={address.city} onChange={(v) => update("city", v)} required />
              <Field label="State" value={address.state} onChange={(v) => update("state", v)} required />
              <Field label="PIN code" value={address.pincode} onChange={(v) => update("pincode", v)} required />
            </div>
          </section>

          <section className="rounded-[26px] border border-border/70 bg-card p-6">
            <p className="font-display text-xl">Payment</p>
            <div className="mt-4 space-y-3">
              <label
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-2xl border p-4",
                  payment === "COD" ? "border-accent bg-accent/5" : "border-border"
                )}
              >
                <input
                  type="radio"
                  name="payment"
                  value="COD"
                  checked={payment === "COD"}
                  onChange={() => setPayment("COD")}
                  className="mt-1 accent-[#2C1E14]"
                />
                <span>
                  <span className="block text-sm font-medium">Cash on Delivery</span>
                  <span className="mt-1 block text-[12px] text-muted-foreground">
                    Pay the courier when your order arrives.
                  </span>
                </span>
              </label>

              <label className="flex cursor-not-allowed items-start gap-3 rounded-2xl border border-dashed border-border p-4 opacity-70">
                <input type="radio" name="payment" value="Online" disabled className="mt-1" />
                <span>
                  <span className="flex items-center gap-2 text-sm font-medium">
                    Online payment <Lock className="h-3.5 w-3.5" />
                  </span>
                  <span className="mt-1 block text-[12px] text-muted-foreground">
                    Being set up — online payments need gateway configuration before they can be
                    accepted. Cash on Delivery is available now.
                  </span>
                </span>
              </label>
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-32 lg:self-start">
          <div className="rounded-[26px] border border-border bg-secondary/40 p-6">
            <p className="font-display text-xl">Order summary</p>
            <div className="mt-4 space-y-3">
              {cart.map((item) => (
                <div key={item.id} className="flex justify-between gap-3 text-[13px]">
                  <span className="text-foreground/80">
                    {item.name} <span className="text-muted-foreground">× {item.quantity}</span>
                  </span>
                  <span>{inr(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="mt-5">
              <div className="flex h-11 items-center gap-2 rounded-full border border-border bg-background px-4">
                <input
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                  placeholder="Coupon code"
                  aria-label="Coupon code"
                  className="w-full bg-transparent text-sm uppercase tracking-[0.1em] outline-none"
                />
              </div>
              {couponMessage && (
                <p className={`mt-2 text-[11px] ${discount > 0 ? "text-[#5B6D5B]" : "text-destructive"}`}>
                  {couponMessage}
                </p>
              )}
            </div>

            <dl className="mt-5 space-y-3 border-t border-border pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd>{inr(subtotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#5B6D5B]">
                  <dt>Discount</dt>
                  <dd>−{inr(discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Delivery</dt>
                <dd>{shipping === 0 ? "Free" : inr(shipping)}</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base font-medium">
                <dt>Total payable</dt>
                <dd>{inr(total)}</dd>
              </div>
            </dl>

            <button
              type="submit"
              disabled={saving}
              className="mt-6 flex h-[52px] w-full items-center justify-center rounded-full bg-primary text-[11px] uppercase tracking-[0.16em] text-primary-foreground disabled:opacity-60"
            >
              {saving ? "Placing order…" : "Place order"}
            </button>
            <p className="mt-3 text-center text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              Totals are recalculated securely on our server
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}

function Field({ label, value, onChange, type = "text", required, className }) {
  return (
    <label className={cn("block", className)}>
      <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</span>
      <input
        type={type}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 h-12 w-full rounded-2xl border border-border bg-background px-4 text-sm outline-none focus:border-accent"
      />
    </label>
  );
}