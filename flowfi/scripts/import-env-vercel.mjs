#!/usr/bin/env node

import { existsSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ENV_FILE = resolve(ROOT, ".env.production");
const dryRun = process.argv.includes("--dry-run");
const skipDatabase = process.argv.includes("--skip-database");

const REQUIRED_KEYS = [
  "DATABASE_URL",
  "AUTH_SECRET",
  "AUTH_URL",
  "NEXT_PUBLIC_APP_URL",
  "AI_API_KEY",
  "AI_BASE_URL",
  "AI_MODEL",
  "BILLING_ENABLED",
  "BETA_ENDS_AT",
  "TRIAL_DAYS",
  "GRANDFATHER_BETA",
];

const OPTIONAL_KEYS = [
  "DIRECT_URL",
  "NEXT_PUBLIC_GOOGLE_ENABLED",
  "AUTH_GOOGLE_ID",
  "AUTH_GOOGLE_SECRET",
  "AI_MAX_OUTPUT_TOKENS",
  "AI_DAILY_REQUEST_LIMIT",
];

const ALL_KEYS = new Set([...REQUIRED_KEYS, ...OPTIONAL_KEYS]);

const SENSITIVE_KEYS = new Set([
  "DATABASE_URL",
  "DIRECT_URL",
  "AUTH_SECRET",
  "AUTH_GOOGLE_SECRET",
  "AI_API_KEY",
]);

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

function run(command, args, options = {}) {
  return spawnSync(command, args, {
    cwd: ROOT,
    encoding: "utf8",
    ...options,
  });
}

if (!existsSync(ENV_FILE)) {
  console.error(`Missing ${ENV_FILE}`);
  console.error("Create it from .env.example first and fill in production values.");
  process.exit(1);
}

const env = parseEnv(readFileSync(ENV_FILE, "utf8"));
const errors = [];
const warnings = [];

for (const key of Object.keys(env)) {
  if (!ALL_KEYS.has(key)) {
    warnings.push(`Skipping unknown key: ${key}`);
  }
}

const requiredKeys = REQUIRED_KEYS.filter(
  (key) => !(skipDatabase && key === "DATABASE_URL")
);

for (const key of requiredKeys) {
  if (isPlaceholder(env[key])) {
    errors.push(`Missing or placeholder value for required key: ${key}`);
  }
}

if (env.NEXT_PUBLIC_GOOGLE_ENABLED === "true") {
  for (const key of ["AUTH_GOOGLE_ID", "AUTH_GOOGLE_SECRET"]) {
    if (isPlaceholder(env[key])) {
      errors.push(
        `NEXT_PUBLIC_GOOGLE_ENABLED=true requires a real value for ${key}`
      );
    }
  }
}

if (!skipDatabase && isPlaceholder(env.DIRECT_URL)) {
  warnings.push(
    "DIRECT_URL is not set. Prisma migrations will fall back to DATABASE_URL; this only works reliably with a direct (non-pooled) connection."
  );
}

const gitignoreCheck = run("git", ["check-ignore", ".env.production"]);
if (gitignoreCheck.status !== 0) {
  errors.push(
    ".env.production is not gitignored. Stop and make sure it can never be committed."
  );
}

if (!existsSync(resolve(ROOT, ".vercel/project.json"))) {
  warnings.push(
    "This directory is not linked to a Vercel project. Run `npx vercel link` before importing."
  );
}

if (warnings.length > 0) {
  for (const warning of warnings) console.warn(`Warning: ${warning}`);
}

if (errors.length > 0) {
  console.error("\nImport aborted:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

const keysToImport = [...REQUIRED_KEYS, ...OPTIONAL_KEYS].filter((key) => {
  if (skipDatabase && (key === "DATABASE_URL" || key === "DIRECT_URL")) {
    return false;
  }
  const value = env[key];
  if (value === undefined) return false;
  if (isPlaceholder(value)) return false;
  return true;
});

if (keysToImport.length === 0) {
  console.error("No importable environment variables found.");
  process.exit(1);
}

if (skipDatabase) {
  console.log(
    "Skipping DATABASE_URL/DIRECT_URL (managed by the Vercel Prisma Postgres integration).\n"
  );
}

console.log(
  `${dryRun ? "Dry run: " : ""}Importing ${keysToImport.length} variables to Vercel Production:\n`
);

for (const key of keysToImport) {
  const value = env[key];
  const sensitive = SENSITIVE_KEYS.has(key) && !key.startsWith("NEXT_PUBLIC_");
  const kind = sensitive ? "secret" : "config";

  console.log(`- ${key} (${kind})`);

  if (dryRun) continue;

  const npx = process.platform === "win32" ? "npx.cmd" : "npx";
  const args = [
    "vercel@latest",
    "env",
    "add",
    key,
    "--environment",
    "production",
    "--force",
    sensitive ? "--sensitive" : "--no-sensitive",
  ];

  const result = spawnSync(npx, args, {
    cwd: ROOT,
    input: value,
    encoding: "utf8",
  });

  if (result.status !== 0) {
    console.error(`\nFailed to add ${key}.`);
    if (result.error) console.error(result.error.message);
    if (result.stdout) console.error(result.stdout.trim());
    if (result.stderr) console.error(result.stderr.trim());
    process.exit(1);
  }
}

if (dryRun) {
  console.log("\nDry run complete. No values were uploaded.");
} else {
  console.log("\nEnvironment variables imported.");
  console.log("Redeploy the Vercel project so the new values take effect.");
}
