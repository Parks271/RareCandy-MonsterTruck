import { NextRequest, NextResponse } from "next/server";
import { garageGetAll, garageAdd, garageDelete } from "@/lib/db";

export async function GET() {
  try {
    const entries = garageGetAll();
    return NextResponse.json(entries);
  } catch (err) {
    console.error("Garage GET error:", err);
    return NextResponse.json({ error: "Failed to load garage" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const entry = garageAdd({
      truck_name: body.truck_name ?? "Unknown",
      brand: body.brand ?? "Unknown",
      series: body.series ?? null,
      year: body.year ?? null,
      rarity: body.rarity ?? "Standard",
      color_primary: body.color_primary ?? null,
      condition: body.condition ?? "loose",
      notes: body.notes ?? null,
      image_data: body.image_data ?? null,
      carded_low: body.carded_low ?? 0,
      carded_median: body.carded_median ?? 0,
      carded_high: body.carded_high ?? 0,
      loose_low: body.loose_low ?? 0,
      loose_median: body.loose_median ?? 0,
      loose_high: body.loose_high ?? 0,
    });
    return NextResponse.json(entry, { status: 201 });
  } catch (err) {
    console.error("Garage POST error:", err);
    return NextResponse.json({ error: "Failed to add to garage" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = parseInt(searchParams.get("id") ?? "0", 10);
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    garageDelete(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Garage DELETE error:", err);
    return NextResponse.json({ error: "Failed to delete entry" }, { status: 500 });
  }
}
