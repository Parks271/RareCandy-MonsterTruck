"use client";

import { useState, useEffect, useMemo } from "react";
import { TruckCard } from "@/components/TruckCard";
import { formatCurrency } from "@/lib/utils";
import type { GarageEntry, Condition } from "@/lib/types";
import { TruckDetailModal } from "@/components/TruckDetailModal";
import { Wallet, SlidersHorizontal, X } from "lucide-react";

type FilterBrand = "All" | string;
type FilterRarity = "All" | string;

export default function GaragePage() {
  const [entries, setEntries] = useState<GarageEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterBrand, setFilterBrand] = useState<FilterBrand>("All");
  const [filterRarity, setFilterRarity] = useState<FilterRarity>("All");
  const [filterYear, setFilterYear] = useState<string>("All");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<GarageEntry | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/garage");
      const data = await res.json();
      setEntries(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleDelete(id: number) {
    await fetch(`/api/garage?id=${id}`, { method: "DELETE" });
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }

  const brands = useMemo(() => {
    const set = new Set(entries.map((e) => e.brand));
    return ["All", ...Array.from(set)];
  }, [entries]);

  const rarities = useMemo(() => {
    const set = new Set(entries.map((e) => e.rarity));
    return ["All", ...Array.from(set)];
  }, [entries]);

  const years = useMemo(() => {
    const set = new Set(entries.filter((e) => e.year).map((e) => String(e.year)));
    return ["All", ...Array.from(set).sort((a, b) => Number(b) - Number(a))];
  }, [entries]);

  const filtered = useMemo(() => {
    return entries.filter((e) => {
      if (filterBrand !== "All" && e.brand !== filterBrand) return false;
      if (filterRarity !== "All" && e.rarity !== filterRarity) return false;
      if (filterYear !== "All" && String(e.year) !== filterYear) return false;
      return true;
    });
  }, [entries, filterBrand, filterRarity, filterYear]);

  const totalValue = useMemo(() => {
    return filtered.reduce((sum, e) => {
      const cond = (e.condition as Condition) || "loose";
      return sum + (cond === "carded" ? e.carded_median : e.loose_median);
    }, 0);
  }, [filtered]);

  const activeFilterCount = [filterBrand, filterRarity, filterYear].filter((f) => f !== "All").length;

  return (
    <main className="min-h-screen bg-[#0f0f0f] pt-14 pb-20">
      <div className="max-w-lg mx-auto px-4">
        {/* Header */}
        <div className="pt-6 pb-4">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-black text-white">My Garage</h1>
              <p className="text-gray-500 text-sm mt-0.5">
                {entries.length} truck{entries.length !== 1 ? "s" : ""} in your collection
              </p>
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="relative flex items-center gap-2 px-3 py-2 rounded-xl border border-[#2a2a2a] text-sm font-semibold text-gray-300 hover:border-[#FF5500] transition-colors"
            >
              <SlidersHorizontal size={15} />
              Filter
              {activeFilterCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#FF5500] text-white text-[9px] font-bold flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          {/* Total value banner */}
          {entries.length > 0 && (
            <div className="mt-4 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-3 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#FF5500]/10 flex items-center justify-center flex-shrink-0">
                <Wallet size={18} className="text-[#FF5500]" />
              </div>
              <div className="flex-1">
                <p className="text-[11px] text-gray-500 uppercase tracking-widest font-semibold">
                  Collection Value
                </p>
                <p className="text-xl font-black text-[#FF5500]">{formatCurrency(totalValue)}</p>
              </div>
              {filtered.length !== entries.length && (
                <p className="text-xs text-gray-600">{filtered.length} shown</p>
              )}
            </div>
          )}
        </div>

        {/* Filter panel */}
        {showFilters && (
          <div className="mb-4 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Filters</span>
              {activeFilterCount > 0 && (
                <button
                  onClick={() => { setFilterBrand("All"); setFilterRarity("All"); setFilterYear("All"); }}
                  className="text-xs text-[#FF5500] font-semibold flex items-center gap-1"
                >
                  <X size={11} /> Clear all
                </button>
              )}
            </div>
            <FilterRow label="Brand" options={brands} value={filterBrand} onChange={setFilterBrand} />
            <FilterRow label="Rarity" options={rarities} value={filterRarity} onChange={setFilterRarity} />
            <FilterRow label="Year" options={years} value={filterYear} onChange={setFilterYear} />
          </div>
        )}

        {/* Grid */}
        {loading ? (
          <LoadingGrid />
        ) : filtered.length === 0 ? (
          <EmptyState hasEntries={entries.length > 0} />
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filtered.map((entry) => (
              <TruckCard
                key={entry.id}
                entry={entry}
                onDelete={handleDelete}
                onClick={() => setSelectedEntry(entry)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Detail modal */}
      {selectedEntry && (
        <TruckDetailModal
          truck={{
            name: selectedEntry.truck_name,
            brand: selectedEntry.brand as import("@/lib/types").Brand,
            series: selectedEntry.series ?? "",
            year: selectedEntry.year,
            rarity: selectedEntry.rarity as import("@/lib/types").RarityTier,
            color_primary: selectedEntry.color_primary ?? "",
            confidence: "high",
            notes: selectedEntry.notes ?? "",
            pricing: {
              carded_low: selectedEntry.carded_low,
              carded_median: selectedEntry.carded_median,
              carded_high: selectedEntry.carded_high,
              loose_low: selectedEntry.loose_low,
              loose_median: selectedEntry.loose_median,
              loose_high: selectedEntry.loose_high,
            },
          }}
          imagePreview={selectedEntry.image_data ?? ""}
          onClose={() => setSelectedEntry(null)}
        />
      )}
    </main>
  );
}

function FilterRow({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <p className="text-[10px] text-gray-600 uppercase tracking-widest mb-1.5">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => (
          <button
            key={opt}
            onClick={() => onChange(opt)}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
              value === opt
                ? "bg-[#FF5500] border-[#FF5500] text-white"
                : "bg-transparent border-[#2a2a2a] text-gray-400 hover:border-gray-500"
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

function LoadingGrid() {
  return (
    <div className="grid grid-cols-2 gap-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="rounded-xl overflow-hidden bg-[#1a1a1a] border border-[#222]">
          <div className="skeleton h-40" />
          <div className="p-3 space-y-2">
            <div className="skeleton h-4 rounded w-3/4" />
            <div className="skeleton h-3 rounded w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({ hasEntries }: { hasEntries: boolean }) {
  return (
    <div className="text-center py-16">
      <div className="text-5xl mb-4">🏁</div>
      <p className="text-white font-bold text-lg">
        {hasEntries ? "No trucks match your filters" : "Your garage is empty"}
      </p>
      <p className="text-gray-500 text-sm mt-2">
        {hasEntries
          ? "Try changing your filters."
          : "Scan a truck on the Scan tab to add it to your collection."}
      </p>
    </div>
  );
}
