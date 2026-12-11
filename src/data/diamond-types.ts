// Types, allowed values, and formatting helpers. Safe to import from client components.

export const SHAPES = [
  "Round",
  "Oval",
  "Cushion",
  "Princess",
  "Emerald",
  "Pear",
  "Radiant",
  "Marquise",
  "Heart",
  "Asscher",
] as const;
export const CUTS = ["Ideal", "Excellent", "Very Good", "Good"] as const;
export const COLORS = ["D", "E", "F", "G", "H", "I", "J", "K"] as const;
export const CLARITIES = ["FL", "IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2"] as const;
export const LABS = ["GIA", "IGI", "GCAL", "AGS"] as const;
/** Polish and symmetry grades. */
export const FINISH_GRADES = ["Excellent", "Very Good", "Good"] as const;
export const FLUORESCENCES = ["None", "Faint", "Medium", "Strong", "Very Strong"] as const;
export const GIRDLES = [
  "Extremely Thin",
  "Very Thin",
  "Thin",
  "Medium",
  "Slightly Thick",
  "Thick",
  "Very Thick",
  "Extremely Thick",
] as const;
export const ORIGINS = ["Natural", "Lab Grown"] as const;

export type Shape = (typeof SHAPES)[number];
export type Cut = (typeof CUTS)[number];
export type Color = (typeof COLORS)[number];
export type Clarity = (typeof CLARITIES)[number];
export type Lab = (typeof LABS)[number];
export type Origin = (typeof ORIGINS)[number];
export type FinishGrade = (typeof FINISH_GRADES)[number];
export type Fluorescence = (typeof FLUORESCENCES)[number];
export type Girdle = (typeof GIRDLES)[number];

/**
 * Which filters apply to which shapes, following rarecarat.com/diamond-search:
 * - Every shape: type, carat, price, color, clarity, cut, certification, polish, symmetry, fluorescence,
 *   table %, depth %, L/W ratio, length / width / height, girdle, price per carat.
 * - Round only: the "Ideal" cut grade, crown angle and pavilion angle.
 * With no shape picked, angles show (as on Rare Carat) but the Ideal cut grade does not.
 */
export function shapeFilterRules(shapes: readonly Shape[]): { cuts: readonly Cut[]; angles: boolean } {
  const round = shapes.includes("Round");
  return {
    cuts: round ? CUTS : CUTS.filter((c) => c !== "Ideal"),
    angles: shapes.length === 0 || round,
  };
}

// Only sku and price are required. Everything else may be missing; the site shows what it has.
export interface Diamond {
  sku: string;
  /** Fallback name when shape/carat are missing (Shopify product title, or CSV "title" column). */
  title?: string;
  origin: Origin; // blank counts as Natural
  shape?: Shape;
  carat?: number;
  cut?: Cut;
  color?: Color;
  clarity?: Clarity;
  price: number; // USD
  lab?: Lab;
  certificate?: string;
  measurements?: string; // e.g. "6.45 x 6.48 x 3.98 mm"
  /** From measurements: length and width (length is the longer side), height (depth in mm). */
  length?: number;
  width?: number;
  height?: number;
  /** Length ÷ width, from measurements. */
  lwRatio?: number;
  polish?: FinishGrade;
  symmetry?: FinishGrade;
  fluorescence?: Fluorescence;
  table?: number; // %
  depth?: number; // %
  /** Girdle range, e.g. ["Medium", "Slightly Thick"] for "Medium to Slightly Thick". */
  girdle?: Girdle[];
  crownAngle?: number; // degrees
  pavilionAngle?: number; // degrees
  images: string[]; // paths under /public or full URLs
  description?: string;
  available: boolean;
  /** Shopify variant ID. Present only when inventory comes from Shopify; required for online checkout. */
  variantId?: string;
}

/** Card/page title, e.g. "1.02 ct Round", "Round Diamond", "1.50 ct Diamond", or the product title. */
export function diamondName(d: Diamond): string {
  if (d.carat && d.shape) return `${d.carat.toFixed(2)} ct ${d.shape}`;
  if (d.shape) return `${d.shape} Diamond`;
  if (d.carat) return `${d.carat.toFixed(2)} ct Diamond`;
  return d.title?.trim() || "Diamond";
}

/** Short spec line from whatever grades are present, e.g. "Ideal · F · VS1 · GIA". */
export function diamondGrades(d: Diamond): string {
  return [d.cut, d.color, d.clarity, d.lab].filter(Boolean).join(" · ");
}

export function formatPrice(n: number) {
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}
