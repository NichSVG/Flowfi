import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const engineName = "libquery_engine-rhel-openssl-3.0.x.so.node";
const source = resolve(root, "src/generated/prisma", engineName);
const destinationDir = resolve(root, ".next/server/chunks");
const destination = resolve(destinationDir, engineName);

if (!existsSync(source)) {
  console.log(`Prisma engine not found at ${source}; skipping copy.`);
  process.exit(0);
}

mkdirSync(destinationDir, { recursive: true });
copyFileSync(source, destination);
console.log(`Copied ${engineName} to .next/server/chunks.`);
