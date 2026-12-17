import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const DEFAULT_SETTINGS = {
  free_shipping_threshold: 1999,
  shipping_fee: 99,
  cod_enabled: true,
  online_payment_enabled: false,
};

const emailRule = z
  .string()
  .trim()
  .min(5)
  .max(120)
  .refine((value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), "Enter a valid email");

async function loadSettings(service) {
  const list = await service.entities.StoreSetting.list();
  const items = Array.isArray(list) ? list : list.items || [];
  return { ...DEFAULT_SETTINGS, ...(items[0] || {}) };
}

function discountFor(coupon, subtotal) {
  if (!coupon) return 0;
  let discount =
    coupon.type === "percent" ? (subtotal * Number(coupon.value || 0)) / 100 : Number(coupon.value || 0);
  if (Number(coupon.max_discount) > 0) discount = Math.min(discount, Number(coupon.max_discount));
  return Math.max(0, Math.round(Math.min(discount, subtotal)));
}

async function findCoupon(service, code) {
  const normalized = String(code || "").trim().toUpperCase();
  if (!normalized) return { coupon: null, reason: "Enter a coupon code" };
  const list = await service.entities.Coupon.filter({ code: normalized });
  const items = Array.isArray(list) ? list : list.items || [];
  const coupon = items[0];
  if (!coupon) return { coupon: null, reason: "That code is not valid" };
  if (coupon.active === false) return { coupon: null, reason: "That code is no longer active" };
  if (coupon.expires_at && new Date(coupon.expires_at) < new Date())
    return { coupon: null, reason: "That code has expired" };
  if (Number(coupon.usage_limit) > 0 && Number(coupon.used_count || 0) >= Number(coupon.usage_limit))
    return { coupon: null, reason: "That code has been fully redeemed" };
  return { coupon, reason: "" };
}

export const validateCoupon = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      code: z.string().trim().min(1).max(40),
      subtotal: z.number().nonnegative().max(10000000),
    })
  )
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const { coupon, reason } = await findCoupon(service, data.code);
    if (!coupon) return { valid: false, discount: 0, message: reason };
    if (data.subtotal < Number(coupon.min_order || 0)) {
      return {
        valid: false,
        discount: 0,
        message: `Add ₹${Number(coupon.min_order) - data.subtotal} more to use this code`,
      };
    }
    return {
      valid: true,
      code: coupon.code,
      discount: discountFor(coupon, data.subtotal),
      message: `${coupon.code} applied`,
    };
  });

export const listPublicCoupons = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const service = context.getBase44().asServiceRole;
  const list = await service.entities.Coupon.list({ limit: 20 });
  const items = Array.isArray(list) ? list : list.items || [];
  const now = new Date();
  return items
    .filter((coupon) => coupon.active !== false && (!coupon.expires_at || new Date(coupon.expires_at) > now))
    .map((coupon) => ({
      code: coupon.code,
      description: coupon.description || "",
      type: coupon.type,
      value: Number(coupon.value || 0),
      min_order: Number(coupon.min_order || 0),
      max_discount: Number(coupon.max_discount || 0),
    }));
});

export const cancelOrder = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ orderId: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const order = await service.entities.Order.get(data.orderId);
    const owns =
      order.created_by_id === context.user.id ||
      order.user_id === context.user.id ||
      (order.email && order.email === context.user.email);
    if (!owns && context.user.role !== "admin") {
      throw Object.assign(new Error("You cannot change this order"), { status: 403 });
    }
    if (!["Placed", "Packed"].includes(order.status)) {
      throw Object.assign(new Error("This order can no longer be cancelled"), { status: 400 });
    }
    await service.entities.Order.update(order.id, { status: "Cancelled" });
    await Promise.all(
      (order.items || []).map(async (item) => {
        const product = await service.entities.Product.get(item.product_id).catch(() => null);
        if (product) {
          await service.entities.Product.update(product.id, {
            stock: Number(product.stock || 0) + Number(item.quantity || 0),
          });
        }
      })
    );
    return { status: "Cancelled" };
  });

export const placeOrder = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      items: z
        .array(
          z.object({
            product_id: z.string().min(1).max(80),
            quantity: z.number().int().min(1).max(20),
            size: z.string().max(20).optional(),
          })
        )
        .min(1)
        .max(30),
      coupon_code: z.string().trim().max(40).optional(),
      payment_method: z.enum(["COD", "Online"]),
      customer_name: z.string().trim().min(2).max(80),
      email: emailRule,
      phone: z.string().trim().min(8).max(15),
      address: z.object({
        full_name: z.string().trim().min(2).max(80),
        phone: z.string().trim().min(8).max(15),
        line1: z.string().trim().min(4).max(160),
        line2: z.string().trim().max(160).optional(),
        city: z.string().trim().min(2).max(60),
        state: z.string().trim().min(2).max(60),
        pincode: z.string().trim().min(4).max(10),
      }),
      notes: z.string().trim().max(400).optional(),
    })
  )
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const settings = await loadSettings(service);

    if (data.payment_method === "Online" && !settings.online_payment_enabled) {
      throw Object.assign(new Error("Online payment is not available yet"), { status: 400 });
    }

    const products = await Promise.all(
      data.items.map((item) => service.entities.Product.get(item.product_id))
    );

    const lines = data.items.map((item, index) => {
      const product = products[index];
      if (product.is_active === false) {
        throw Object.assign(new Error(`${product.name} is no longer available`), { status: 400 });
      }
      if (Number(product.stock) < item.quantity) {
        throw Object.assign(new Error(`Only ${product.stock} left of ${product.name}`), {
          status: 400,
        });
      }
      return {
        product_id: product.id,
        name: product.name,
        slug: product.slug,
        image: product.images?.[0] || "",
        price: Number(product.price),
        quantity: item.quantity,
        size: item.size || "",
      };
    });

    const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);

    let coupon = null;
    if (data.coupon_code) {
      const found = await findCoupon(service, data.coupon_code);
      if (found.coupon && subtotal >= Number(found.coupon.min_order || 0)) coupon = found.coupon;
    }
    const discount = discountFor(coupon, subtotal);

    const freeShippingAt = Number(settings.free_shipping_threshold || 0);
    const shippingFee = subtotal - discount >= freeShippingAt ? 0 : Number(settings.shipping_fee || 0);
    const total = Math.max(0, subtotal - discount + shippingFee);

    const order = await service.entities.Order.create({
      order_number: `NX${Date.now().toString().slice(-8)}`,
      user_id: context.user.id,
      items: lines,
      subtotal,
      discount,
      shipping_fee: shippingFee,
      total,
      coupon_code: coupon?.code || "",
      payment_method: data.payment_method,
      payment_status: data.payment_method === "COD" ? "Pending" : "Paid",
      status: "Placed",
      customer_name: data.customer_name,
      email: data.email,
      phone: data.phone,
      shipping_address: data.address,
      notes: data.notes || "",
    });

    await service.entities.Product.bulkUpdate(
      lines.map((line) => {
        const product = products.find((p) => p.id === line.product_id);
        return { id: line.product_id, stock: Math.max(0, Number(product.stock) - line.quantity) };
      })
    );

    if (coupon) {
      await service.entities.Coupon.update(coupon.id, {
        used_count: Number(coupon.used_count || 0) + 1,
      });
    }

    const cartItems = await service.entities.CartItem.filter({
      created_by_id: context.user.id,
    });
    const cartList = Array.isArray(cartItems) ? cartItems : cartItems.items || [];
    await Promise.all(cartList.map((item) => service.entities.CartItem.delete(item.id)));

    return order;
  });