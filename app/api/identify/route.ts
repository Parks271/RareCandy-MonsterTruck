import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import trucksData from "@/data/trucks.json";
import type { TruckCatalogEntry, IdentifiedTruck } from "@/lib/types";

const catalog = trucksData as TruckCatalogEntry[];

const SYSTEM_PROMPT = `You are an expert 1:64 scale monster truck diecast collector and identifier. When given an image, identify the truck with as much detail as possible. Return ONLY a valid JSON object with these fields:
- name: truck name (e.g. 'Grave Digger', 'Megalodon', 'El Toro Loco')
- brand: one of ['Hot Wheels Monster Trucks', 'Spin Master Monster Jam', 'Greenlight Kings of Crunch', 'ERTL', 'Racing Champions', 'Unknown']
- series: specific series or release (e.g. 'Series 3', '2024 Treasure Hunt', 'Series 38')
- year: estimated year if identifiable (number or null)
- rarity: one of ['Standard', 'Treasure Hunt', 'Chase', 'World Finals', 'Super Treasure Hunt', 'Unknown']
- color_primary: main body color
- confidence: 'high', 'medium', or 'low'
- notes: any variant details, special markings, or collector notes

If you cannot identify it as a monster truck diecast, return a JSON object with an 'error' field containing a brief message. Do not include any text outside the JSON object.`;

function matchCatalog(identified: IdentifiedTruck): TruckCatalogEntry | null {
  const nameLower = identified.name.toLowerCase();
  const brandLower = identified.brand.toLowerCase();

  // Exact name + brand match first
  let match = catalog.find(
    (t) =>
      t.name.toLowerCase() === nameLower &&
      t.brand.toLowerCase() === brandLower
  );
  if (match) return match;

  // Name match with rarity match
  match = catalog.find(
    (t) =>
      t.name.toLowerCase() === nameLower &&
      t.rarity === identified.rarity
  );
  if (match) return match;

  // Name match only
  match = catalog.find((t) => t.name.toLowerCase() === nameLower);
  return match ?? null;
}

function estimatePricing(rarity: string) {
  const tiers: Record<string, { cl: number; cm: number; ch: number; ll: number; lm: number; lh: number }> = {
    Standard: { cl: 5, cm: 7, ch: 12, ll: 3, lm: 5, lh: 8 },
    "Treasure Hunt": { cl: 18, cm: 28, ch: 45, ll: 12, lm: 20, lh: 35 },
    Chase: { cl: 28, cm: 45, ch: 70, ll: 18, lm: 30, lh: 50 },
    "World Finals": { cl: 40, cm: 65, ch: 110, ll: 25, lm: 45, lh: 80 },
    "Super Treasure Hunt": { cl: 75, cm: 130, ch: 210, ll: 45, lm: 85, lh: 150 },
    Unknown: { cl: 4, cm: 6, ch: 10, ll: 2, lm: 4, lh: 7 },
  };
  const t = tiers[rarity] ?? tiers.Unknown;
  return {
    carded_low: t.cl,
    carded_median: t.cm,
    carded_high: t.ch,
    loose_low: t.ll,
    loose_median: t.lm,
    loose_high: t.lh,
  };
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("image") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey || apiKey === "placeholder") {
      return NextResponse.json(
        { error: "ANTHROPIC_API_KEY is not configured. Add your key to .env.local." },
        { status: 503 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");
    const mediaType = (file.type || "image/jpeg") as
      | "image/jpeg"
      | "image/png"
      | "image/gif"
      | "image/webp";

    const client = new Anthropic({ apiKey });

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: { type: "base64", media_type: mediaType, data: base64 },
            },
            {
              type: "text",
              text: "Please identify this monster truck diecast and return the JSON object.",
            },
          ],
        },
      ],
    });

    const rawText =
      message.content[0].type === "text" ? message.content[0].text : "";

    // Strip markdown code fences if present
    const cleaned = rawText.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();

    let parsed: IdentifiedTruck;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      return NextResponse.json(
        { error: "Could not parse identification response", raw: rawText },
        { status: 422 }
      );
    }

    if (parsed.error) {
      return NextResponse.json({ error: parsed.error }, { status: 422 });
    }

    // Merge catalog pricing
    const catalogMatch = matchCatalog(parsed);
    if (catalogMatch) {
      parsed.pricing = {
        carded_low: catalogMatch.carded_low,
        carded_median: catalogMatch.carded_median,
        carded_high: catalogMatch.carded_high,
        loose_low: catalogMatch.loose_low,
        loose_median: catalogMatch.loose_median,
        loose_high: catalogMatch.loose_high,
      };
      parsed.catalogId = catalogMatch.id;
    } else {
      parsed.pricing = estimatePricing(parsed.rarity ?? "Unknown");
    }

    return NextResponse.json(parsed);
  } catch (err) {
    console.error("Identify error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
