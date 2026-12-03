#!/usr/bin/env node

import { existsSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const fileArg = process.argv.indexOf("--file");
const envFile =
  fileArg >= 0
    ? resolve(ROOT, process.argv[fileArg + 1])
    : resolve(ROOT, ".env.production");

function parseEnv(content) {
  const values = {};

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (!match) continue;

    const [, key, rawValue] = match;
    let value = rawValue.trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    values[key] = value;
  }

  return values;
}

function isPlaceholder(value) {
  if (!value) return true;
  if (/^<.*>$/.test(value)) return true;
  if (/^replace[-_]/i.test(value)) return true;
  if (/^your[-_]/i.test(value)) return true;
  if (/^changeme/i.test(value)) return true;
  return false;
}

if (!existsSync(envFile)) {
  console.error(`Missing env file: ${envFile}`);
  console.error(
    "Run: npx vercel env pull .env.vercel.pull --environment production"
  );
  console.error("Then rerun: npm run vercel:migrate -- --file .env.vercel.pull");
  process.exit(1);
}

const env = parseEnv(readFileSync(envFile, "utf8"));
const directUrl = env.DATABASE_URL || env.PRISMA_DATABASE_URL || env.DIRECT_URL;

if (isPlaceholder(directUrl)) {
  console.error(
    "No usable database URL found. Fill DIRECT_URL or DATABASE_URL in the env file."
  );
  console.error(
    "For Prisma Postgres, use the direct database URL, not DATABASE_URL_POOLED."
  );
  process.exit(1);
}

console.log(`Using database URL from ${envFile} (value hidden).`);
console.log("Running prisma migrate deploy...\n");

const npx = process.platform === "win32" ? "npx.cmd" : "npx";
const result = spawnSync(npx, ["prisma", "migrate", "deploy"], {
  cwd: ROOT,
  env: {
    ...process.env,
    DATABASE_URL: directUrl,
    DIRECT_URL: directUrl,
  },
  stdio: "inherit",
});

if (result.status !== 0) {
  console.error("\nMigration failed.");
  if (result.error) console.error(result.error.message);
  process.exit(1);
}

console.log("\nMigrations applied successfully.");
