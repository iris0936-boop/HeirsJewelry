/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { type Diamond, diamondGrades, diamondName, formatPrice } from "@/data/diamond-types";
import { ShapeIcon } from "./ShapeIcon";

/** Shows the first image, or a soft placeholder with the shape icon when no photo exists yet. */
export function DiamondImage({ diamond, className = "" }: { diamond: Diamond; className?: string }) {
  if (diamond.images[0]) {
    return (
      <img
        src={diamond.images[0]}
        alt={diamondName(diamond)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }
  return (
    <div
      className={`flex h-full w-full items-center justify-center bg-gradient-to-br from-chip to-selected text-gold/60 ${className}`}
    >
      <ShapeIcon shape={diamond.shape ?? "Round"} className="h-1/2 w-1/2" />
    </div>
  );
}

export function DiamondCard({ diamond, query = "" }: { diamond: Diamond; query?: string }) {
  return (
    <Link
      href={`/diamonds/${diamond.sku}${query}`}
      className="group overflow-hidden border border-line bg-paper transition hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="aspect-square overflow-hidden">
        <DiamondImage diamond={diamond} className="transition duration-500 group-hover:scale-105" />
      </div>
      <div className="p-4">
        <p className="text-sm font-medium text-ink">{diamondName(diamond)}</p>
        {diamondGrades(diamond) && <p className="mt-1 text-xs text-taupe">{diamondGrades(diamond)}</p>}
        {diamond.lwRatio !== undefined && diamond.shape !== "Round" && (
          <p className="mt-0.5 text-xs text-taupe">{diamond.lwRatio.toFixed(2)} ratio</p>
        )}
        <div className="mt-3 flex items-center justify-between">
          <p className="text-[13px] font-medium text-ink">{formatPrice(diamond.price)}</p>
          <span className="text-[10px] uppercase tracking-[0.12em] text-gold">
            {diamond.origin === "Lab Grown" ? "Lab-grown" : "Natural"}
          </span>
        </div>
      </div>
    </Link>
  );
}
