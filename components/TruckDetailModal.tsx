"use client";

import { useState } from "react";
import { X, CheckCircle, Heart, Tag, Calendar, Layers, Info } from "lucide-react";
import { RarityBadge } from "./RarityBadge";
import { ValueDisplay } from "./ValueDisplay";
import { cn } from "@/lib/utils";
import type { IdentifiedTruck, Condition } from "@/lib/types";

interface Props {
  truck: IdentifiedTruck;
  imagePreview: string;
  onClose: () => void;
  onAddedToGarage?: () => void;
  onAddedToWishlist?: () => void;
}

export function TruckDetailModal({
  truck,
  imagePreview,
  onClose,
  onAddedToGarage,
  onAddedToWishlist,
}: Props) {
  const [condition, setCondition] = useState<Condition>("loose");
  const [garageStatus, setGarageStatus] = useState<"idle" | "loading" | "done">("idle");
  const [wishlistStatus, setWishlistStatus] = useState<"idle" | "loading" | "done">("idle");

  const pricing = truck.pricing ?? {
    carded_low: 0, carded_median: 0, carded_high: 0,
    loose_low: 0, loose_median: 0, loose_high: 0,
  };

  async function addToGarage() {
    if (garageStatus !== "idle") return;
    setGarageStatus("loading");
    try {
      await fetch("/api/garage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          truck_name: truck.name,
          brand: truck.brand,
          series: truck.series,
          year: truck.year,
          rarity: truck.rarity,
          color_primary: truck.color_primary,
          condition,
          notes: truck.notes,
          image_data: imagePreview,
          ...pricing,
        }),
      });
      setGarageStatus("done");
      onAddedToGarage?.();
    } catch {
      setGarageStatus("idle");
    }
  }

  async function addToWishlist() {
    if (wishlistStatus !== "idle") return;
    setWishlistStatus("loading");
    try {
      await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          truck_name: truck.name,
          brand: truck.brand,
          series: truck.series,
          year: truck.year,
          rarity: truck.rarity,
          color_primary: truck.color_primary,
          condition,
          notes: truck.notes,
          image_data: imagePreview,
          ...pricing,
        }),
      });
      setWishlistStatus("done");
      onAddedToWishlist?.();
    } catch {
      setWishlistStatus("idle");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Sheet */}
      <div className="relative w-full max-w-lg bg-[#141414] rounded-t-2xl sm:rounded-2xl border border-[#2a2a2a] overflow-hidden max-h-[92vh] flex flex-col">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-1.5 rounded-full bg-[#222] text-gray-400 hover:text-white transition-colors"
        >
          <X size={18} />
        </button>

        {/* Image */}
        <div className="relative h-52 bg-[#0f0f0f] flex-shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imagePreview}
            alt={truck.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-transparent" />
          <div className="absolute bottom-3 left-4">
            <RarityBadge rarity={truck.rarity} size="lg" />
          </div>
          {/* Confidence indicator */}
          <div className="absolute top-3 left-4">
            <span
              className={cn(
                "text-[10px] font-semibold px-2 py-1 rounded border",
                truck.confidence === "high" && "bg-green-950 text-green-400 border-green-800",
                truck.confidence === "medium" && "bg-yellow-950 text-yellow-400 border-yellow-800",
                truck.confidence === "low" && "bg-red-950 text-red-400 border-red-800"
              )}
            >
              {truck.confidence?.toUpperCase()} CONFIDENCE
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1 p-4 space-y-4">
          {/* Title */}
          <div>
            <h2 className="text-2xl font-black text-white leading-tight">{truck.name}</h2>
            <p className="text-[#FF5500] font-semibold text-sm mt-0.5">{truck.brand}</p>
          </div>

          {/* Meta grid */}
          <div className="grid grid-cols-2 gap-2">
            <MetaItem icon={<Layers size={13} />} label="Series" value={truck.series || "—"} />
            <MetaItem icon={<Calendar size={13} />} label="Year" value={truck.year?.toString() || "—"} />
            <MetaItem icon={<Tag size={13} />} label="Color" value={truck.color_primary || "—"} />
            <MetaItem icon={<Info size={13} />} label="Rarity" value={truck.rarity} />
          </div>

          {/* Notes */}
          {truck.notes && (
            <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-3">
              <p className="text-xs text-gray-400 leading-relaxed">{truck.notes}</p>
            </div>
          )}

          {/* Condition toggle */}
          <div>
            <label className="text-xs text-gray-500 uppercase tracking-widest font-semibold block mb-2">
              Condition
            </label>
            <div className="flex rounded-lg overflow-hidden border border-[#2a2a2a]">
              <button
                onClick={() => setCondition("loose")}
                className={cn(
                  "flex-1 py-2 text-sm font-semibold transition-colors",
                  condition === "loose"
                    ? "bg-[#FF5500] text-white"
                    : "bg-[#1a1a1a] text-gray-400 hover:text-white"
                )}
              >
                Loose
              </button>
              <button
                onClick={() => setCondition("carded")}
                className={cn(
                  "flex-1 py-2 text-sm font-semibold transition-colors",
                  condition === "carded"
                    ? "bg-[#FF5500] text-white"
                    : "bg-[#1a1a1a] text-gray-400 hover:text-white"
                )}
              >
                Carded (MIB)
              </button>
            </div>
          </div>

          {/* Value */}
          <div>
            <label className="text-xs text-gray-500 uppercase tracking-widest font-semibold block mb-3">
              eBay Sold Comps
            </label>
            <ValueDisplay condition={condition} {...pricing} size="lg" />
          </div>
        </div>

        {/* Action buttons */}
        <div className="p-4 border-t border-[#1e1e1e] flex gap-3 flex-shrink-0">
          <button
            onClick={addToGarage}
            disabled={garageStatus !== "idle"}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm transition-all",
              garageStatus === "done"
                ? "bg-green-700 text-white"
                : garageStatus === "loading"
                ? "bg-[#FF5500]/60 text-white cursor-wait"
                : "bg-[#FF5500] text-white hover:bg-[#e64d00] active:scale-95"
            )}
          >
            {garageStatus === "done" ? (
              <>
                <CheckCircle size={16} />
                In Garage
              </>
            ) : (
              <>
                <GarageIcon size={16} />
                Add to Garage
              </>
            )}
          </button>

          <button
            onClick={addToWishlist}
            disabled={wishlistStatus !== "idle"}
            className={cn(
              "flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-sm border transition-all",
              wishlistStatus === "done"
                ? "bg-pink-900/40 border-pink-700 text-pink-400"
                : wishlistStatus === "loading"
                ? "border-[#2a2a2a] text-gray-600 cursor-wait"
                : "border-[#2a2a2a] text-gray-300 hover:border-[#FF5500] hover:text-[#FF5500] active:scale-95"
            )}
          >
            {wishlistStatus === "done" ? (
              <Heart size={16} fill="currentColor" />
            ) : (
              <Heart size={16} />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function MetaItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="bg-[#1a1a1a] border border-[#222] rounded-lg p-2.5">
      <div className="flex items-center gap-1.5 text-gray-600 mb-1">
        {icon}
        <span className="text-[10px] uppercase tracking-wider font-semibold">{label}</span>
      </div>
      <div className="text-sm text-gray-200 font-medium truncate">{value}</div>
    </div>
  );
}

function GarageIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}
