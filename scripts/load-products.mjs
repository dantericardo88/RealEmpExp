#!/usr/bin/env node
/**
 * Load products from a CSV file into the database.
 *
 * Usage:
 *   node scripts/load-products.mjs                          # uses scripts/products.csv
 *   node scripts/load-products.mjs path/to/my-products.csv  # custom file
 *   node scripts/load-products.mjs --clear                  # delete all products first, then load
 *
 * CSV format:
 *   - First row must be headers (see products.csv for the template)
 *   - Arrays use pipe (|) as separator:  "Gluten|Dairy|Eggs"
 *   - Booleans: true/false
 *   - image_url: leave empty or provide a URL
 *   - Upserts on slug — existing products are updated, new ones are inserted
 */

import pg from "pg";
import { createHash } from "crypto";
import { readFileSync, writeFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

/**
 * Cache-busting: append ?v=<8-char content hash> to image URLs that
 * point at a file in /public. When the file's bytes change, the hash
 * changes, the URL changes, every browser cache treats it as a new
 * resource. Same effect as Next.js's automatic asset hashing for
 * imported assets, but driven by the CSV loader so it works for the
 * /public/products/ images we reference by path.
 *
 * Returns the original URL untouched for: null/empty, external URLs,
 * or paths whose file can't be read (logs a warning).
 */
function versionedImageUrl(imageUrl) {
  if (!imageUrl) return null;
  if (!imageUrl.startsWith("/")) return imageUrl; // external / data URL
  // Strip any existing ?v=… so re-running the loader doesn't double-stack
  const cleanPath = imageUrl.split("?")[0];
  const fsPath = resolve(root, "public" + cleanPath);
  try {
    const data = readFileSync(fsPath);
    const hash = createHash("md5").update(data).digest("hex").slice(0, 8);
    return `${cleanPath}?v=${hash}`;
  } catch {
    console.warn(`   ⚠  Could not hash ${cleanPath} (file missing?) — using URL as-is`);
    return cleanPath;
  }
}

// ── Load .env.local ─────────────────────────────────────────
const envPath = resolve(root, ".env.local");
try {
  const envContent = readFileSync(envPath, "utf-8");
  for (const line of envContent.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim();
    if (!process.env[key]) process.env[key] = value;
  }
} catch {
  console.error("⚠  No .env.local found — using default local Supabase connection");
}

// ── Parse args ──────────────────────────────────────────────
const args = process.argv.slice(2);
const clearFirst = args.includes("--clear");
const csvArg = args.find((a) => !a.startsWith("--"));
const csvPath = resolve(csvArg || resolve(__dirname, "products.csv"));

// ── Parse CSV ───────────────────────────────────────────────
function parseCSV(content) {
  const rows = [];
  let current = "";
  let inQuotes = false;
  const lines = [];

  // Split into lines, preserving quotes so splitCSVLine can parse fields
  for (let i = 0; i < content.length; i++) {
    const ch = content[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      current += ch;
    } else if (ch === "\n" && !inQuotes) {
      lines.push(current);
      current = "";
    } else if (ch === "\r" && !inQuotes) {
      // skip carriage returns
    } else {
      current += ch;
    }
  }
  if (current.trim()) lines.push(current);

  if (lines.length < 2) {
    console.error("CSV must have a header row and at least one data row");
    process.exit(1);
  }

  const headers = splitCSVLine(lines[0]);

  for (let i = 1; i < lines.length; i++) {
    const values = splitCSVLine(lines[i]);
    if (values.length === 0 || (values.length === 1 && !values[0])) continue;
    const row = {};
    headers.forEach((h, idx) => {
      row[h.trim()] = (values[idx] || "").trim();
    });
    rows.push(row);
  }

  return rows;
}

function splitCSVLine(line) {
  const result = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

// ── Transform row to DB record ──────────────────────────────
function toRecord(row) {
  const toBool = (v) => v?.toLowerCase() === "true";
  const toArray = (v) => (v ? v.split("|").map((s) => s.trim()).filter(Boolean) : []);
  const toNum = (v) => (v ? Number(v) : 0);

  return {
    name: row.name,
    slug: row.slug,
    description: row.description || "",
    short_description: row.short_description || "",
    protein_type: row.protein_type,
    spice_level: row.spice_level || "mild",
    is_vegetarian: toBool(row.is_vegetarian),
    is_vegan: toBool(row.is_vegan),
    is_kid_friendly: toBool(row.is_kid_friendly),
    allergens: toArray(row.allergens),
    tags: toArray(row.tags),
    calories_per_serving: toNum(row.calories_per_serving),
    protein_grams: toNum(row.protein_grams),
    carbs_grams: toNum(row.carbs_grams),
    fat_grams: toNum(row.fat_grams),
    price_cents: toNum(row.price_cents),
    image_url: versionedImageUrl(row.image_url) || null,
    category: row.category || "empanada",
  };
}

// ── Update STATIC_ITEMS in marketing menu page ─────────────
async function updateMenuPage(rows) {
  const menuPagePath = resolve(root, "src/app/(marketing)/menu/page.tsx");
  let pageContent;
  try {
    pageContent = readFileSync(menuPagePath, "utf-8");
  } catch {
    console.error("⚠  Could not read menu page — skipping static menu update");
    return;
  }

  // Group rows by category
  const categories = {};
  for (const row of rows) {
    const cat = row.category || "empanada";
    if (!categories[cat]) categories[cat] = [];
    categories[cat].push(row);
  }

  // Build a static item entry from a CSV row
  function buildEntry(row) {
    const allergens = row.allergens
      ? row.allergens.split("|").map((s) => s.trim()).filter((s) => s && s.toLowerCase() !== "none" && s.toLowerCase() !== "gluten free")
      : [];
    const allergensStr = allergens.length > 0
      ? `[${allergens.map((a) => `"${a}"`).join(", ")}]`
      : "[]";
    const versionedUrl = versionedImageUrl(row.image_url);
    const imageUrl = versionedUrl ? `"${versionedUrl}"` : "null";
    const desc = (row.description || "").replace(/"/g, '\\"');
    const name = row.name.replace(/"/g, '\\"');
    const cat = row.category || "empanada";

    return `  {
    id: "${row.slug}",
    name: "${name}",
    description:
      "${desc}",
    price_cents: ${Number(row.price_cents) || 450},
    spice_level: "${row.spice_level || "mild"}",
    protein_type: "${row.protein_type}",
    is_vegetarian: ${row.is_vegetarian?.toLowerCase() === "true"},
    is_vegan: ${row.is_vegan?.toLowerCase() === "true"},
    is_kid_friendly: ${row.is_kid_friendly?.toLowerCase() === "true"},
    allergens: ${allergensStr},
    calories: ${Number(row.calories_per_serving) || 0},
    image_url: ${imageUrl},
    category: "${cat}",
  }`;
  }

  // Build full STATIC_ITEMS content grouped by category
  const sectionLabels = {
    empanada: "Empanadas",
    mains: "Mains",
    antojitos: "Antojitos",  // legacy
    extras: "Extras",        // legacy
    salsa: "Salsas",
    paleta: "Paletas",
  };
  const categoryOrder = ["empanada", "mains", "antojitos", "extras", "salsa", "paleta"];

  let allEntries = "";
  for (const cat of categoryOrder) {
    const items = categories[cat];
    if (!items || items.length === 0) continue;
    const label = sectionLabels[cat] || cat;
    const padded = ` ${label} `.padEnd(55, "─");
    allEntries += `  /* ─── ${padded} */\n`;
    allEntries += items.map(buildEntry).join(",\n") + ",\n";
  }

  // Replace entire STATIC_ITEMS array
  const startMarker = "const STATIC_ITEMS: MenuItem[] = [";
  const endRe = /\];\s*\nexport default async function MenuPage\(\)/;
  const startIdx = pageContent.indexOf(startMarker);
  const endMatch = endRe.exec(pageContent);

  if (startIdx === -1 || !endMatch) {
    console.error("⚠  Could not find STATIC_ITEMS markers in menu page — skipping update");
    return;
  }

  const updated =
    pageContent.slice(0, startIdx) +
    "const STATIC_ITEMS: MenuItem[] = [\n" +
    allEntries +
    "];\n\nexport default async function MenuPage()" +
    pageContent.slice(endMatch.index + endMatch[0].length);

  writeFileSync(menuPagePath, updated, "utf-8");
  console.log(`📝 Updated static menu page`);
  console.log(`   Wrote ${rows.length} total entries across ${Object.keys(categories).length} categories\n`);
}

// ── Main ────────────────────────────────────────────────────
async function main() {
  console.log(`📄 Reading CSV: ${csvPath}`);
  const content = readFileSync(csvPath, "utf-8");
  const rows = parseCSV(content);
  console.log(`   Found ${rows.length} product(s)\n`);

  // Update the static menu page with CSV data
  await updateMenuPage(rows);

  // Connect to Postgres
  // Default to the local Supabase Postgres; allow DATABASE_URL to point
  // at a different cluster (e.g. production Supabase). For prod, grab
  // the URI from Supabase Dashboard → Project Settings → Database →
  // Connection string → URI (use the "direct connection" with your
  // DB password substituted in for the [YOUR-PASSWORD] placeholder).
  const connectionString =
    process.env.DATABASE_URL ||
    "postgresql://postgres:postgres@127.0.0.1:54322/postgres";
  const target = process.env.DATABASE_URL ? "remote (DATABASE_URL)" : "local";
  const client = new pg.Client({
    connectionString,
    ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : undefined,
  });
  await client.connect();
  console.log(`🔌 Connected to database (${target})\n`);

  try {
    if (clearFirst) {
      // Delete in order respecting foreign keys
      await client.query("DELETE FROM box_slots");
      await client.query("DELETE FROM menu_items");
      await client.query("DELETE FROM substitution_records");
      await client.query("DELETE FROM products");
      console.log("🗑  Cleared all existing products\n");
    }

    let inserted = 0;
    let updated = 0;
    let errors = 0;

    for (const row of rows) {
      const record = toRecord(row);

      if (!record.name || !record.slug || !record.protein_type) {
        console.error(`   ⚠  Skipping row — missing name, slug, or protein_type: ${JSON.stringify(row)}`);
        errors++;
        continue;
      }

      try {
        const result = await client.query(
          `INSERT INTO products (
            name, slug, description, short_description,
            protein_type, spice_level,
            is_vegetarian, is_vegan, is_kid_friendly,
            allergens, tags,
            calories_per_serving, protein_grams, carbs_grams, fat_grams,
            price_cents, image_url, category
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
          ON CONFLICT (slug) DO UPDATE SET
            name = EXCLUDED.name,
            description = EXCLUDED.description,
            short_description = EXCLUDED.short_description,
            protein_type = EXCLUDED.protein_type,
            spice_level = EXCLUDED.spice_level,
            is_vegetarian = EXCLUDED.is_vegetarian,
            is_vegan = EXCLUDED.is_vegan,
            is_kid_friendly = EXCLUDED.is_kid_friendly,
            allergens = EXCLUDED.allergens,
            tags = EXCLUDED.tags,
            calories_per_serving = EXCLUDED.calories_per_serving,
            protein_grams = EXCLUDED.protein_grams,
            carbs_grams = EXCLUDED.carbs_grams,
            fat_grams = EXCLUDED.fat_grams,
            price_cents = EXCLUDED.price_cents,
            image_url = COALESCE(NULLIF(EXCLUDED.image_url, ''), products.image_url),
            category = EXCLUDED.category,
            updated_at = now()
          RETURNING (xmax = 0) AS is_insert`,
          [
            record.name, record.slug, record.description, record.short_description,
            record.protein_type, record.spice_level,
            record.is_vegetarian, record.is_vegan, record.is_kid_friendly,
            record.allergens, record.tags,
            record.calories_per_serving, record.protein_grams, record.carbs_grams, record.fat_grams,
            record.price_cents, record.image_url, record.category,
          ]
        );

        const isInsert = result.rows[0]?.is_insert;
        if (isInsert) {
          inserted++;
          console.log(`   ✅ INSERT  ${record.name} (${record.slug})`);
        } else {
          updated++;
          console.log(`   🔄 UPDATE  ${record.name} (${record.slug})`);
        }
      } catch (err) {
        errors++;
        console.error(`   ❌ ERROR   ${record.name}: ${err.message}`);
      }
    }

    console.log(`\n─── Done ───────────────────────────────`);
    console.log(`   Inserted: ${inserted}`);
    console.log(`   Updated:  ${updated}`);
    console.log(`   Errors:   ${errors}`);
    console.log(`   Total:    ${rows.length}`);

    // ── Link empanada products into the published menu window ──
    // The /box and /menu pages read from menu_items, so loading products
    // alone isn't enough — they also need menu_items rows pointing at the
    // currently-published menu window.
    const { rows: windows } = await client.query(
      `SELECT id, name FROM menu_windows
       WHERE status = 'published'
       ORDER BY start_date DESC LIMIT 1`
    );

    if (windows.length === 0) {
      console.log(`\n   ⚠  No published menu_window found — skipped menu_items link`);
    } else {
      const windowId = windows[0].id;
      // Wipe any stale menu_items for this window, then re-link every
      // product from the CSV. /menu reads from menu_items so non-empanada
      // categories (salsas, paletas, extras) need to be linked too;
      // /box filters menu_items to category='empanada' so subscription
      // boxes still only contain empanadas.
      //
      // substitution_eligible is true only for empanadas — they're the
      // only thing the subscription substitution flow swaps in/out.
      await client.query("DELETE FROM menu_items WHERE menu_window_id = $1", [windowId]);
      const linkResult = await client.query(
        `INSERT INTO menu_items (menu_window_id, product_id, display_order, substitution_eligible)
         SELECT $1, p.id, row_number() OVER (ORDER BY p.created_at),
                p.category = 'empanada'
         FROM products p
         WHERE p.is_active = true
           AND p.slug = ANY($2::text[])
         RETURNING id`,
        [windowId, rows.map((r) => r.slug)]
      );
      console.log(`\n   📋 Linked ${linkResult.rowCount} product(s) into "${windows[0].name}"`);
    }

    // Show final product count
    const { rows: countRows } = await client.query("SELECT count(*) FROM products WHERE is_active = true");
    console.log(`   Active products in DB: ${countRows[0].count}`);
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
