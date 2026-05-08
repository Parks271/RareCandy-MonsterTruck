import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const DB_DIR = path.join(process.cwd(), ".haulpass");
const DB_PATH = path.join(DB_DIR, "haulpass.db");

let _db: Database.Database | null = null;

function getDb(): Database.Database {
  if (_db) return _db;

  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  _db = new Database(DB_PATH);
  _db.pragma("journal_mode = WAL");
  _db.pragma("foreign_keys = ON");

  _db.exec(`
    CREATE TABLE IF NOT EXISTS garage (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      truck_name TEXT NOT NULL,
      brand TEXT NOT NULL,
      series TEXT,
      year INTEGER,
      rarity TEXT NOT NULL DEFAULT 'Standard',
      color_primary TEXT,
      condition TEXT NOT NULL DEFAULT 'loose',
      notes TEXT,
      image_data TEXT,
      carded_low REAL DEFAULT 0,
      carded_median REAL DEFAULT 0,
      carded_high REAL DEFAULT 0,
      loose_low REAL DEFAULT 0,
      loose_median REAL DEFAULT 0,
      loose_high REAL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS wishlist (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      truck_name TEXT NOT NULL,
      brand TEXT NOT NULL,
      series TEXT,
      year INTEGER,
      rarity TEXT NOT NULL DEFAULT 'Standard',
      color_primary TEXT,
      condition TEXT,
      notes TEXT,
      image_data TEXT,
      carded_low REAL DEFAULT 0,
      carded_median REAL DEFAULT 0,
      carded_high REAL DEFAULT 0,
      loose_low REAL DEFAULT 0,
      loose_median REAL DEFAULT 0,
      loose_high REAL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  return _db;
}

export type DbRow = {
  id: number;
  truck_name: string;
  brand: string;
  series: string | null;
  year: number | null;
  rarity: string;
  color_primary: string | null;
  condition: string | null;
  notes: string | null;
  image_data: string | null;
  carded_low: number;
  carded_median: number;
  carded_high: number;
  loose_low: number;
  loose_median: number;
  loose_high: number;
  created_at: string;
};

// --- Garage ---
export function garageGetAll(): DbRow[] {
  return getDb().prepare("SELECT * FROM garage ORDER BY created_at DESC").all() as DbRow[];
}

export function garageAdd(data: Omit<DbRow, "id" | "created_at">): DbRow {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO garage (truck_name, brand, series, year, rarity, color_primary, condition, notes, image_data,
      carded_low, carded_median, carded_high, loose_low, loose_median, loose_high)
    VALUES (@truck_name, @brand, @series, @year, @rarity, @color_primary, @condition, @notes, @image_data,
      @carded_low, @carded_median, @carded_high, @loose_low, @loose_median, @loose_high)
  `);
  const result = stmt.run(data);
  return db.prepare("SELECT * FROM garage WHERE id = ?").get(result.lastInsertRowid) as DbRow;
}

export function garageDelete(id: number): void {
  getDb().prepare("DELETE FROM garage WHERE id = ?").run(id);
}

// --- Wishlist ---
export function wishlistGetAll(): DbRow[] {
  return getDb().prepare("SELECT * FROM wishlist ORDER BY created_at DESC").all() as DbRow[];
}

export function wishlistAdd(data: Omit<DbRow, "id" | "created_at">): DbRow {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO wishlist (truck_name, brand, series, year, rarity, color_primary, condition, notes, image_data,
      carded_low, carded_median, carded_high, loose_low, loose_median, loose_high)
    VALUES (@truck_name, @brand, @series, @year, @rarity, @color_primary, @condition, @notes, @image_data,
      @carded_low, @carded_median, @carded_high, @loose_low, @loose_median, @loose_high)
  `);
  const result = stmt.run(data);
  return db.prepare("SELECT * FROM wishlist WHERE id = ?").get(result.lastInsertRowid) as DbRow;
}

export function wishlistDelete(id: number): void {
  getDb().prepare("DELETE FROM wishlist WHERE id = ?").run(id);
}
