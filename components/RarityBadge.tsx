"use client";

import { cn } from "@/lib/utils";
import type { RarityTier } from "@/lib/types";

const RARITY_STYLES: Record<RarityTier, { bg: string; text: string; border: string; label: string }> = {
  Standard: {
    bg: "bg-gray-800",
    text: "text-gray-300",
    border: "border-gray-600",
    label: "Standard",
  },
  "Treasure Hunt": {
    bg: "bg-amber-950",
    text: "text-amber-400",
    border: "border-amber-600",
    label: "Treasure Hunt",
  },
  Chase: {
    bg: "bg-blue-950",
    text: "text-blue-400",
    border: "border-blue-600",
    label: "Chase",
  },
  "World Finals": {
    bg: "bg-red-950",
    text: "text-red-400",
    border: "border-red-700",
    label: "World Finals",
  },
  "Super Treasure Hunt": {
    bg: "bg-violet-950",
    text: "text-violet-400",
    border: "border-violet-600",
    label: "Super TH",
  },
  Unknown: {
    bg: "bg-gray-800",
    text: "text-gray-500",
    border: "border-gray-700",
    label: "Unknown",
  },
};

interface Props {
  rarity: RarityTier | string;
  size?: "sm" | "md" | "lg";
}

export function RarityBadge({ rarity, size = "md" }: Props) {
  const tier = (rarity as RarityTier) in RARITY_STYLES ? (rarity as RarityTier) : "Unknown";
  const styles = RARITY_STYLES[tier];

  return (
    <span
      className={cn(
        "inline-flex items-center font-semibold tracking-wide rounded border",
        styles.bg,
        styles.text,
        styles.border,
        size === "sm" && "text-[10px] px-1.5 py-0.5",
        size === "md" && "text-xs px-2 py-1",
        size === "lg" && "text-sm px-3 py-1.5"
      )}
    >
      {tier === "Treasure Hunt" && <span className="mr-1">🔥</span>}
      {tier === "Super Treasure Hunt" && <span className="mr-1">⚡</span>}
      {tier === "Chase" && <span className="mr-1">💎</span>}
      {tier === "World Finals" && <span className="mr-1">🏆</span>}
      {styles.label}
    </span>
  );
}
