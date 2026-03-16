import pg from "pg";
import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

// Load .env.local
const envContent = readFileSync(resolve(root, ".env.local"), "utf-8");
for (const line of envContent.split("\n")) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const eqIndex = trimmed.indexOf("=");
  if (eqIndex === -1) continue;
  const key = trimmed.slice(0, eqIndex).trim();
  const value = trimmed.slice(eqIndex + 1).trim();
  if (!process.env[key]) process.env[key] = value;
}

const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!SERVICE_ROLE_KEY) {
  console.error("SUPABASE_SERVICE_ROLE_KEY not found in .env.local");
  process.exit(1);
}

const PROJECT_REF = "pdbamtwtwvrriruizdhk";

const strategies = [
  {
    name: "Pooler session mode (port 5432)",
    config: {
      host: `aws-0-us-east-1.pooler.supabase.com`,
      port: 5432,
      database: "postgres",
      user: `postgres.${PROJECT_REF}`,
      password: SERVICE_ROLE_KEY,
      ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 15000,
    },
  },
  {
    name: "Direct connection",
    config: {
      host: `db.${PROJECT_REF}.supabase.co`,
      port: 5432,
      database: "postgres",
      user: "postgres",
      password: SERVICE_ROLE_KEY,
      ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 15000,
    },
  },
  {
    name: "Pooler transaction mode (port 6543)",
    config: {
      host: `aws-0-us-east-1.pooler.supabase.com`,
      port: 6543,
      database: "postgres",
      user: `postgres.${PROJECT_REF}`,
      password: SERVICE_ROLE_KEY,
      ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 15000,
    },
  },
];

async function main() {
  console.log("Connecting to Supabase PostgreSQL...\n");

  let client = null;
  for (const strategy of strategies) {
    try {
      console.log(`  Trying: ${strategy.name}...`);
      const c = new pg.Client(strategy.config);
      await c.connect();
      const res = await c.query("SELECT 1 as test");
      if (res.rows[0].test !== 1) throw new Error("Test query failed");
      console.log(`  SUCCESS: Connected via ${strategy.name}\n`);
      client = c;
      break;
    } catch (err) {
      console.log(`  Failed: ${err.message}\n`);
    }
  }

  if (!client) {
    console.error("All connection strategies failed.");
    console.error("Your database password may be required instead of the service_role key.");
    console.error("Find it at: Supabase Dashboard > Settings > Database");
    process.exit(1);
  }

  try {
    console.log("Running schema migration...");
    const migration = readFileSync(
      resolve(root, "supabase/migrations/00001_initial_schema.sql"),
      "utf-8"
    );
    await client.query(migration);
    console.log("Schema migration complete.\n");

    console.log("Running seed data...");
    const seed = readFileSync(resolve(root, "supabase/seed.sql"), "utf-8");
    await client.query(seed);
    console.log("Seed data complete.\n");

    console.log("Database setup finished successfully!");
  } catch (err) {
    if (err.message.includes("already exists")) {
      console.log("Tables already exist — re-running seed only...");
      try {
        const seed = readFileSync(resolve(root, "supabase/seed.sql"), "utf-8");
        await client.query(seed);
        console.log("Seed data applied.");
      } catch (seedErr) {
        console.log("Seed also failed (data may already exist):", seedErr.message);
      }
    } else {
      console.error("SQL Error:", err.message);
      process.exit(1);
    }
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error("Fatal:", err.message);
  process.exit(1);
});
