#!/usr/bin/env node
/**
 * Copies the generated GraphQL schema from the nextgen api service.
 * Run from the api-docs repo root after regenerating nextgen's schema (`yarn generate` in nextgen).
 */
import { copyFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = resolve(repoRoot, "../nextgen/api/src/__generated__/schema.graphql");
const target = join(repoRoot, "schema.graphql");

if (!existsSync(source)) {
  console.error(`Source schema not found: ${source}`);
  console.error("Clone nextgen alongside api-docs and run yarn generate in nextgen/api.");
  process.exit(1);
}

copyFileSync(source, target);
console.log(`Synced schema.graphql from ${source}`);
