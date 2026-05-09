#!/usr/bin/env node
/**
 * Load users from a CSV file into Supabase Auth + the profiles table.
 *
 * Usage:
 *   node scripts/load-users.mjs                     # uses scripts/users.csv
 *   node scripts/load-users.mjs path/to/file.csv    # custom path
 *
 * CSV columns (header row required):
 *   email        — required, unique
 *   full_name    — required
 *   role         — required: customer | admin | ops | support | staff
 *   phone        — optional
 *   password     — optional; only used for NEW users. If blank, the
 *                  DEFAULT_PASSWORD below is set. Existing users keep
 *                  whatever password they already had — this script
 *                  never resets passwords.
 *
 * Behaviour per row:
 *   • If a user with this email already exists → update profile
 *     (full_name, role, phone). Password is not touched.
 *   • Otherwise → create the auth user with email_confirm=true (so
 *     they can sign in immediately), then upsert the profile.
 *
 * Requires SUPABASE_SERVICE_ROLE_KEY and NEXT_PUBLIC_SUPABASE_URL in
 * .env.local (already used by the rest of the app).
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

const VALID_ROLES = new Set(["customer", "admin", "ops", "support", "staff"]);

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
  console.error("⚠  No .env.local found");
  process.exit(1);
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error("⚠  NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set");
  process.exit(1);
}

// Default password applied when the CSV "password" column is blank for a
// brand-new user. Set DEFAULT_USER_PASSWORD in .env.local (preferred) — the
// fallback below is intentionally generic and meant to be rotated.
const DEFAULT_PASSWORD = process.env.DEFAULT_USER_PASSWORD || "ChangeMe-RealEmp-2026!";

// ── Parse args ──────────────────────────────────────────────
const args = process.argv.slice(2);
const csvArg = args.find((a) => !a.startsWith("--"));
const csvPath = resolve(csvArg || resolve(__dirname, "users.csv"));

// ── CSV parsing (same approach as load-products.mjs) ────────
function parseCSV(content) {
  const lines = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < content.length; i++) {
    const ch = content[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      current += ch;
    } else if (ch === "\n" && !inQuotes) {
      lines.push(current);
      current = "";
    } else if (ch === "\r" && !inQuotes) {
      // skip
    } else {
      current += ch;
    }
  }
  if (current.trim()) lines.push(current);

  if (lines.length < 2) {
    console.error("CSV must have a header row and at least one data row");
    process.exit(1);
  }

  const headers = splitCSVLine(lines[0]).map((h) => h.trim());
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const values = splitCSVLine(lines[i]);
    if (values.length === 0 || (values.length === 1 && !values[0])) continue;
    const row = {};
    headers.forEach((h, idx) => {
      row[h] = (values[idx] ?? "").trim();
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

// ── Find an auth user by email via the Admin API ────────────
// listUsers paginates; we walk pages until we find a match or run out.
async function findAuthUserByEmail(admin, email) {
  const wanted = email.toLowerCase();
  let page = 1;
  // 1000 is the max page size Supabase Auth allows
  const perPage = 1000;
  for (;;) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage });
    if (error) throw error;
    const match = data.users.find((u) => u.email?.toLowerCase() === wanted);
    if (match) return match;
    if (data.users.length < perPage) return null;
    page++;
  }
}

// ── Main ────────────────────────────────────────────────────
async function main() {
  console.log(`📄 Reading CSV: ${csvPath}`);
  const content = readFileSync(csvPath, "utf-8");
  const rows = parseCSV(content);
  console.log(`   Found ${rows.length} user(s)\n`);

  const admin = createClient(SUPABASE_URL, SERVICE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  let created = 0;
  let updated = 0;
  let errors = 0;
  const newUsersWithDefaultPwd = [];

  for (const row of rows) {
    const email = (row.email || "").toLowerCase();
    const fullName = row.full_name || null;
    const role = (row.role || "").toLowerCase();
    const phone = row.phone || null;
    const password = row.password || "";

    if (!email || !fullName || !role) {
      console.error(`   ❌ SKIP    missing email/full_name/role: ${JSON.stringify(row)}`);
      errors++;
      continue;
    }
    if (!VALID_ROLES.has(role)) {
      console.error(`   ❌ ${email}: invalid role "${role}" (allowed: ${[...VALID_ROLES].join(", ")})`);
      errors++;
      continue;
    }

    try {
      const existing = await findAuthUserByEmail(admin, email);

      if (existing) {
        // Existing user — update profile only. Never touch the password.
        const { error } = await admin
          .from("profiles")
          .update({ role, full_name: fullName, phone })
          .eq("id", existing.id);
        if (error) throw error;
        updated++;
        console.log(`   🔄 UPDATE  ${email} (role=${role})`);
      } else {
        // New user — create via Admin API with email auto-confirmed.
        const pwd = password || DEFAULT_PASSWORD;
        const { data: created_user, error: createErr } = await admin.auth.admin.createUser({
          email,
          password: pwd,
          email_confirm: true,
          user_metadata: { full_name: fullName },
        });
        if (createErr) throw createErr;

        // The handle_new_user trigger inserts a profiles row automatically.
        // Update it with the role + phone (the trigger only sets id/email/full_name).
        const { error: profErr } = await admin
          .from("profiles")
          .update({ role, full_name: fullName, phone })
          .eq("id", created_user.user.id);
        if (profErr) throw profErr;

        created++;
        if (!password) newUsersWithDefaultPwd.push(email);
        console.log(`   ✅ CREATE  ${email} (role=${role})`);
      }
    } catch (err) {
      errors++;
      // Supabase Admin API rejects plain objects ({code, message, status})
      // rather than Error instances, so String(err) was producing "[object Object]"
      // and hiding the real cause. Pull out the most informative field.
      const msg =
        err instanceof Error
          ? err.message
          : err && typeof err === "object"
            ? err.message ||
              err.msg ||
              err.error_description ||
              err.error ||
              JSON.stringify(err)
            : String(err);
      console.error(`   ❌ ${email}: ${msg}`);
    }
  }

  console.log(`\n─── Done ───────────────────────────────`);
  console.log(`   Created:  ${created}`);
  console.log(`   Updated:  ${updated}`);
  console.log(`   Errors:   ${errors}`);
  console.log(`   Total:    ${rows.length}`);

  if (newUsersWithDefaultPwd.length > 0) {
    console.log(`\n   🔑 ${newUsersWithDefaultPwd.length} new user(s) created with default password:`);
    console.log(`      "${DEFAULT_PASSWORD}"`);
    console.log(`      Share with these users so they can sign in (and change it):`);
    for (const e of newUsersWithDefaultPwd) console.log(`        - ${e}`);
  }
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
