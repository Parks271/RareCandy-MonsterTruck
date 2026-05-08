export type RarityTier =
  | "Standard"
  | "Treasure Hunt"
  | "Chase"
  | "World Finals"
  | "Super Treasure Hunt"
  | "Unknown";

export type Brand =
  | "Hot Wheels Monster Trucks"
  | "Spin Master Monster Jam"
  | "Greenlight Kings of Crunch"
  | "ERTL"
  | "Racing Champions"
  | "Unknown";

export type Condition = "carded" | "loose";

export interface TruckPricing {
  carded_low: number;
  carded_median: number;
  carded_high: number;
  loose_low: number;
  loose_median: number;
  loose_high: number;
}

export interface TruckCatalogEntry extends TruckPricing {
  id: string;
  name: string;
  brand: Brand;
  series: string;
  year: number;
  rarity: RarityTier;
  color_primary: string;
  notes?: string;
}

export interface IdentifiedTruck {
  name: string;
  brand: Brand;
  series: string;
  year: number | null;
  rarity: RarityTier;
  color_primary: string;
  confidence: "high" | "medium" | "low";
  notes: string;
  error?: string;
  // Pricing merged from catalog or estimated
  pricing?: TruckPricing;
  catalogId?: string;
}

export interface GarageEntry {
  id: number;
  truck_name: string;
  brand: string;
  series: string;
  year: number | null;
  rarity: RarityTier;
  color_primary: string;
  condition: Condition;
  notes: string;
  image_data: string | null;
  carded_low: number;
  carded_median: number;
  carded_high: number;
  loose_low: number;
  loose_median: number;
  loose_high: number;
  created_at: string;
}

export interface WishlistEntry extends Omit<GarageEntry, "condition"> {
  condition: Condition | null;
}
