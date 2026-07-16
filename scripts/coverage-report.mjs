import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = path.join(root, "data");
const coverage = JSON.parse(fs.readFileSync(path.join(dataDir, "coverage.json"), "utf8"));
let total = 0, target = 0;
console.log("Command-ER v3 coverage report\n");
for (const row of coverage) {
  total += row.currentCount;
  target += row.targetCount;
  const pct = Math.min(100, row.coveragePercent);
  console.log(`${row.tool.padEnd(34)} ${String(row.currentCount).padStart(4)} / ${String(row.targetCount).padStart(4)} ${String(pct).padStart(3)}%  ${row.status}`);
  if (row.knownGaps?.length) console.log(`  gaps: ${row.knownGaps.join("; ")}`);
}
console.log(`\nTotal entries: ${total}`);
console.log(`Target floor:   ${target}`);
console.log(`Overall:        ${Math.round(total / target * 100)}% of v3 floor`);
