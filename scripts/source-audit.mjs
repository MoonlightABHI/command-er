import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = path.join(root, "data");
const files = ["powershell.json","linux.json","cmd.json","illustrator.json","premiere-pro.json","after-effects.json","davinci-resolve.json","blender.json","obs.json","windows-shortcuts.json","powertoys.json"];
const domains = new Map();
const missing = [];
for (const file of files) {
  const arr = JSON.parse(fs.readFileSync(path.join(dataDir, file), "utf8"));
  for (const item of arr) {
    if (!item.sourceUrl) { missing.push(`${file}:${item.slug}`); continue; }
    let host = "invalid";
    try { host = new URL(item.sourceUrl).hostname; } catch {}
    domains.set(host, (domains.get(host) ?? 0) + 1);
  }
}
console.log("Source domain audit\n");
for (const [host,count] of [...domains.entries()].sort((a,b)=>b[1]-a[1])) console.log(`${String(count).padStart(4)}  ${host}`);
if (missing.length) {
  console.error(`\nMissing source URLs: ${missing.length}`);
  for (const m of missing.slice(0,25)) console.error(`- ${m}`);
  process.exit(1);
}
console.log("\nAll entries include source URLs.");
