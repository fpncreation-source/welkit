import type { Company, Guide } from "./types";

export interface Theme {
  primary: string;
  secondary: string;
  accent: string;
  onPrimary: string;
}

function luminance(hex: string) {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function readableOn(hex: string) {
  try {
    return luminance(hex) > 0.45 ? "#111111" : "#FFFFFF";
  } catch {
    return "#FFFFFF";
  }
}

export function resolveTheme(company: Company, guide: Guide): Theme {
  const useCompany = guide.use_company_colors;
  const primary = (!useCompany && guide.primary_color) || company.primary_color || "#1F4E5F";
  const secondary = (!useCompany && guide.secondary_color) || company.secondary_color || "#F4EDE4";
  const accent = (!useCompany && guide.accent_color) || company.accent_color || "#E07A5F";
  return { primary, secondary, accent, onPrimary: readableOn(primary) };
}

/** Paletas prontas para quem não quer escolher do zero. */
export const PRESET_PALETTES = [
  { name: "Litoral", primary: "#1F4E5F", secondary: "#F4EDE4", accent: "#E07A5F" },
  { name: "Serra", primary: "#2F3E2E", secondary: "#EEF0E6", accent: "#C9A227" },
  { name: "Sol", primary: "#B3541E", secondary: "#FFF6EA", accent: "#1C6E8C" },
  { name: "Urbano", primary: "#1E1E24", secondary: "#F2F2F2", accent: "#E4572E" },
  { name: "Lavanda", primary: "#4B3F72", secondary: "#F5F2FA", accent: "#E8A87C" },
  { name: "Tropical", primary: "#0B6E4F", secondary: "#F1FAF5", accent: "#FF7F50" },
];
