export function inr(value) {
  const n = Number(value || 0);
  return `₹${n.toLocaleString("en-IN")}`;
}

export function discountPercent(price, original) {
  const p = Number(price || 0);
  const o = Number(original || 0);
  if (!o || o <= p) return 0;
  return Math.round(((o - p) / o) * 100);
}

export function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

export function estimatedDelivery(value, days = 4) {
  if (!value) return "—";
  const date = new Date(value);
  date.setDate(date.getDate() + days);
  return formatDate(date);
}