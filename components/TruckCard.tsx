"use client";

import { useState } from "react";
import { Trash2, Tag } from "lucide-react";
import { RarityBadge } from "./RarityBadge";
import { formatCurrency } from "@/lib/utils";
import type { GarageEntry, Condition } from "@/lib/types";

interface Props {
  entry: GarageEntry;
  onDelete?: (id: number) => void;
  onClick?: () => void;
}

export function TruckCard({ entry, onDelete, onClick }: Props) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const condition = (entry.condition as Condition) || "loose";
  const median =
    condition === "carded" ? entry.carded_median : entry.loose_median;

  function handleDelete(e: React.MouseEvent) {
    e.stopPropagation();
    if (confirmDelete) {
      onDelete?.(entry.id);
    } else {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 2500);
    }
  }

  return (
    <div
      className="truck-card-glow bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl overflow-hidden cursor-pointer group"
      onClick={onClick}
    >
      {/* Image area */}
      <div className="relative h-40 bg-[#111] flex items-center justify-center overflow-hidden">
        {entry.image_data ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={entry.image_data}
            alt={entry.truck_name}
            className="w-full h-full object-cover"
          />
        ) : (
          <TruckPlaceholder />
        )}
        <div className="absolute top-2 right-2">
          <RarityBadge rarity={entry.rarity} size="sm" />
        </div>
        {onDelete && (
          <button
            onClick={handleDelete}
            className={`absolute top-2 left-2 p-1.5 rounded-lg transition-all ${
              confirmDelete
                ? "bg-red-600 text-white opacity-100"
                : "bg-black/60 text-gray-400 opacity-0 group-hover:opacity-100"
            }`}
            title={confirmDelete ? "Click again to confirm" : "Remove"}
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>

      {/* Info */}
      <div className="p-3">
        <div className="font-bold text-sm text-white truncate leading-tight">
          {entry.truck_name}
        </div>
        <div className="text-[11px] text-gray-500 truncate mt-0.5">
          {entry.brand}
        </div>
        {entry.series && (
          <div className="text-[11px] text-gray-600 truncate">{entry.series}</div>
        )}

        <div className="mt-2.5 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Tag size={11} className="text-gray-600" />
            <span className="text-[11px] text-gray-500 capitalize">{condition}</span>
          </div>
          <span className="text-[#FF5500] font-bold text-sm">
            {formatCurrency(median)}
          </span>
        </div>
      </div>
    </div>
  );
}

function TruckPlaceholder() {
  return (
    <div className="flex flex-col items-center gap-2 text-gray-700">
      <svg width="48" height="32" viewBox="0 0 48 32" fill="none">
        {/* Simplified truck silhouette */}
        <rect x="4" y="12" width="32" height="12" rx="2" fill="currentColor" />
        <rect x="28" y="6" width="12" height="10" rx="1" fill="currentColor" />
        <circle cx="12" cy="26" r="5" fill="#0f0f0f" stroke="currentColor" strokeWidth="2" />
        <circle cx="32" cy="26" r="5" fill="#0f0f0f" stroke="currentColor" strokeWidth="2" />
        <circle cx="12" cy="26" r="2" fill="currentColor" />
        <circle cx="32" cy="26" r="2" fill="currentColor" />
      </svg>
      <span className="text-xs">No photo</span>
    </div>
  );
}
