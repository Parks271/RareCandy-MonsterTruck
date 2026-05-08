"use client";

import { formatCurrency } from "@/lib/utils";
import type { Condition } from "@/lib/types";

interface Props {
  condition: Condition;
  carded_low: number;
  carded_median: number;
  carded_high: number;
  loose_low: number;
  loose_median: number;
  loose_high: number;
  size?: "sm" | "md" | "lg";
}

export function ValueDisplay({
  condition,
  carded_low,
  carded_median,
  carded_high,
  loose_low,
  loose_median,
  loose_high,
  size = "md",
}: Props) {
  const low = condition === "carded" ? carded_low : loose_low;
  const median = condition === "carded" ? carded_median : loose_median;
  const high = condition === "carded" ? carded_high : loose_high;

  if (size === "sm") {
    return (
      <span className="text-[#FF5500] font-bold text-sm">
        {formatCurrency(median)}
      </span>
    );
  }

  return (
    <div className="flex items-end gap-4">
      <div className="text-center">
        <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-0.5">Low</div>
        <div className="text-gray-400 font-semibold text-sm">{formatCurrency(low)}</div>
      </div>
      <div className="text-center">
        <div className="text-[10px] text-gray-400 uppercase tracking-widest mb-0.5">Median</div>
        <div
          className={cn(
            "font-bold",
            size === "lg" ? "text-2xl text-[#FF5500]" : "text-xl text-[#FF5500]"
          )}
        >
          {formatCurrency(median)}
        </div>
      </div>
      <div className="text-center">
        <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-0.5">High</div>
        <div className="text-gray-400 font-semibold text-sm">{formatCurrency(high)}</div>
      </div>
    </div>
  );
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
