export function brl(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export function randomSuffix(n = 4) {
  const a = "abcdefghjkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < n; i++) out += a[Math.floor(Math.random() * a.length)];
  return out;
}

export function appUrl() {
  const url =
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
    "http://localhost:3000";
  return url.replace(/\/$/, "");
}

export function routeLinks(address?: string | null, mapsUrl?: string | null) {
  if (!address && !mapsUrl) return null;
  const q = encodeURIComponent(address || "");
  return {
    google: mapsUrl || `https://www.google.com/maps/dir/?api=1&destination=${q}`,
    waze: `https://waze.com/ul?q=${q}&navigate=yes`,
    embed: address ? `https://maps.google.com/maps?q=${q}&z=15&output=embed` : null,
  };
}

export function waLink(phone: string) {
  return `https://wa.me/${phone.replace(/\D/g, "")}`;
}
