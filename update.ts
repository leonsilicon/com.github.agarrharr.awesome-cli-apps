#!/usr/bin/env bun
// Regenerates awesome-cli-apps.json from an upstream agarrharr/awesome-cli-apps revision.
// Usage: bun update.ts <40-character upstream commit SHA>
import { join } from "node:path";
import { parseAwesomeCliApps } from "./parse.ts";

const revision = Bun.argv[2];
if (!revision || !/^[a-f0-9]{40}$/.test(revision)) {
  throw new Error("Usage: bun update.ts <40-character upstream commit SHA>");
}
const raw = `https://raw.githubusercontent.com/agarrharr/awesome-cli-apps/${revision}/readme.md`;
const response = await fetch(raw);
if (!response.ok) throw new Error(`Could not fetch Awesome CLI Apps (${response.status})`);
const { listings, references } = parseAwesomeCliApps(await response.text());
const path = join(import.meta.dirname, "awesome-cli-apps.json");
await Bun.write(path, `${JSON.stringify({ revision, listings, references }, null, 2)}\n`);
console.log(`${listings.length} project listings and ${references.length} reference collections`);
