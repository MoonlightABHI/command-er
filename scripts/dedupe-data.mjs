import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = path.join(root, "data");
const files = ["powershell.json","linux.json","cmd.json","illustrator.json","premiere-pro.json","after-effects.json","davinci-resolve.json","blender.json","obs.json","windows-shortcuts.json","powertoys.json"];
let duplicateCount = 0;
for (const file of files) {
  const full = path.join(dataDir, file);
  const arr = JSON.parse(fs.readFileSync(full, "utf8"));
  const seen = new Map();
  const out = [];
  for (const item of arr) {
    const key = [item.toolSlug, item.name, item.command ?? "", item.shortcut ?? "", item.category].join("|").toLowerCase();
    if (seen.has(key)) {
      duplicateCount += 1;
      console.log(`duplicate skipped in ${file}: ${item.slug} duplicates ${seen.get(key)}`);
      continue;
    }
    seen.set(key, item.slug);
    out.push(item);
  }
  if (out.length !== arr.length) fs.writeFileSync(full, JSON.stringify(out, null, 2) + "\n");
}
console.log(duplicateCount ? `Removed ${duplicateCount} duplicates.` : "No duplicates found.");
