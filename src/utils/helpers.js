export function formatDate(date) {
  const value = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(value.getTime())) return "";
  return value.toLocaleDateString();
}
export function formatCurrency(amount) {
  const value = Number(amount);
  return `₹${Number.isFinite(value) ? value.toLocaleString("en-IN") : "0"}`;
}
export function normalizeServices(services) {
  return Array.isArray(services) ? services.filter(item => typeof item === "string" && item.trim()) : [];
}
