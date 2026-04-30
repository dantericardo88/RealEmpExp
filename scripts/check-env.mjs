#!/usr/bin/env node
// Validates .env.local presence + format. Logs only formats and lengths,
// never values. Safe to share output. Delete this file after testing.

import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const envPath = resolve(root, ".env.local");

const REQUIRED = {
  NEXT_PUBLIC_SUPABASE_URL:           [/^https?:\/\//, "must start with http(s)://"],
  NEXT_PUBLIC_SUPABASE_ANON_KEY:      [/^[A-Za-z0-9_.-]{40,}$/, "long token (40+ chars, base64-ish)"],
  SUPABASE_SERVICE_ROLE_KEY:          [/^[A-Za-z0-9_.-]{40,}$/, "long token (40+ chars, base64-ish)"],
  STRIPE_SECRET_KEY:                  [/^sk_(test|live)_/, "must start with sk_test_ or sk_live_"],
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: [/^pk_(test|live)_/, "must start with pk_test_ or pk_live_"],
  STRIPE_WEBHOOK_SECRET:              [/^whsec_/, "must start with whsec_"],
  NEXT_PUBLIC_APP_URL:                [/^https?:\/\//, "must start with http(s)://"],
  TWILIO_ACCOUNT_SID:                 [/^AC[a-f0-9]{32}$/, "Twilio Account SID: AC + 32 hex chars"],
  TWILIO_AUTH_TOKEN:                  [/^[a-f0-9]{32}$/, "Twilio Auth Token: 32 hex chars"],
  TWILIO_PHONE_NUMBER:                [/^\+[1-9][0-9]{6,14}$/, "E.164 format: + followed by 7-15 digits"],
};

const OPTIONAL = {
  SMS_DRY_RUN:           [/^(true|false)?$/, "true | false | unset"],
  DEFAULT_USER_PASSWORD: [/^.+$/, "any non-empty string"],
};

const env = {};
const raw = readFileSync(envPath, "utf-8");
for (const rawLine of raw.split("\n")) {
  const line = rawLine.trim();
  if (!line || line.startsWith("#") || !line.includes("=")) continue;
  const eq = line.indexOf("=");
  const k = line.slice(0, eq).trim();
  let v = line.slice(eq + 1).trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    v = v.slice(1, -1);
  }
  env[k] = v;
}

function pad(s, n) { return s + " ".repeat(Math.max(0, n - s.length)); }

function check(name, [pattern, hint], required) {
  if (!(name in env)) {
    if (required) return `[FAIL] ${pad(name, 40)} MISSING -- ${hint}`;
    return `[----] ${pad(name, 40)} unset (optional, ${hint})`;
  }
  const val = env[name];
  if (!val) return `[FAIL] ${pad(name, 40)} EMPTY -- ${hint}`;
  if (!pattern.test(val)) {
    const preview = val.length > 6 ? val.slice(0, 6) + "..." : "(short value)";
    return `[FAIL] ${pad(name, 40)} BAD FORMAT (got "${preview}") -- ${hint}`;
  }
  return `[ OK ] ${pad(name, 40)} (${val.length} chars)`;
}

console.log("=".repeat(70));
console.log("REQUIRED:");
console.log("=".repeat(70));
for (const [name, spec] of Object.entries(REQUIRED)) {
  console.log("  " + check(name, spec, true));
}

console.log("\nOPTIONAL:");
console.log("=".repeat(70));
for (const [name, spec] of Object.entries(OPTIONAL)) {
  console.log("  " + check(name, spec, false));
}

console.log("\nEXTRA (in .env.local but not on the checklist):");
console.log("=".repeat(70));
const known = new Set([...Object.keys(REQUIRED), ...Object.keys(OPTIONAL)]);
const extras = Object.keys(env).filter((k) => !known.has(k));
if (extras.length === 0) console.log("  (none)");
else for (const k of extras) console.log("  - " + k);
