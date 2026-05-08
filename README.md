# HaulPass — 1:64 Monster Truck Collector App

> RareCandy for monster truck diecasts. Snap a photo, get AI-powered identification, see eBay comp pricing, and manage your collection.

## Features

- **AI Photo ID** — Upload any photo and Claude Vision identifies brand, series, rarity tier, color, year, and notes
- **Market Value** — Low / Median / High pricing pulled from a seed catalog matched to real eBay sold comp ranges
- **Garage** — Your personal collection with total value tracking and filters by brand, rarity, and year
- **Wishlist** — Track trucks you're hunting for, with estimated market value to spot deals
- **Mobile-first** — Designed for use at swap meets, Walmart, and flea markets

## Tech Stack

- **Next.js 14** (App Router)
- **Tailwind CSS** — Dark theme with electric orange (#FF5500) accent
- **Anthropic Claude API** (`claude-sonnet-4-20250514`) for photo identification
- **better-sqlite3** — Local SQLite database for Garage and Wishlist persistence
- **Radix UI** — Accessible dialog primitives
- **Lucide React** — Icons

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure your Anthropic API key

Edit `.env.local` and replace `placeholder` with your real key:

```bash
ANTHROPIC_API_KEY=sk-ant-...
```

Get your key at [console.anthropic.com](https://console.anthropic.com).

### 3. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Usage

### Scan a Truck
1. Go to the **Scan** tab (home)
2. Tap the upload zone or drag-and-drop a photo
3. Wait ~3–5 seconds for Claude Vision to identify the truck
4. Review the **Truck Detail Card** — name, brand, series, rarity badge, and eBay comp pricing
5. Toggle **Loose / Carded (MIB)** condition to see adjusted prices
6. Tap **Add to Garage** or **Add to Wishlist**

### Garage
- View all collected trucks in a 2-column grid
- See **total collection value** at the top
- Filter by Brand, Rarity, or Year
- Tap any card to see full detail; swipe/tap the trash icon to remove

### Wishlist
- Same layout as Garage
- Tracks trucks you want; shows loose median to signal deal pricing

## Project Structure

```
app/
  page.tsx           # Scan page (home)
  garage/page.tsx    # Garage collection view
  wishlist/page.tsx  # Wishlist view
  layout.tsx         # Root layout with Navbar
  api/
    identify/route.ts  # POST — Claude Vision identification
    garage/route.ts    # GET / POST / DELETE
    wishlist/route.ts  # GET / POST / DELETE

components/
  Navbar.tsx           # Top header + bottom tab nav
  TruckDetailModal.tsx # Full truck info modal with actions
  TruckCard.tsx        # Grid card for Garage/Wishlist
  RarityBadge.tsx      # Colored badge (Standard/TH/Chase/WF/STH)
  ValueDisplay.tsx     # Low/Median/High price row

lib/
  db.ts    # SQLite database via better-sqlite3
  types.ts # Shared TypeScript types
  utils.ts # cn() + formatCurrency()

data/
  trucks.json  # 22-truck seed catalog with realistic eBay pricing
```

## Rarity Tiers & Pricing Reference

| Tier | Loose | Carded |
|------|-------|--------|
| Standard | $3–8 | $5–12 |
| Treasure Hunt | $12–35 | $18–45 |
| Chase | $18–50 | $28–70 |
| World Finals | $25–80 | $40–110 |
| Super Treasure Hunt | $45–150 | $75–210 |
| Vintage ERTL (carded) | $10–40 | $30–110 |

## Notes

- The SQLite database is stored at `.haulpass/haulpass.db` (gitignored)
- Images are stored as base64 data URIs inside SQLite — fine for a local prototype
- Pricing will be replaced with live eBay Sold Listings API in v2
