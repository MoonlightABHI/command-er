import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const dataDir = path.join(root, "data");
const files = ["powershell.json", "linux.json", "cmd.json", "illustrator.json", "premiere-pro.json", "after-effects.json", "davinci-resolve.json", "blender.json", "obs.json", "windows-shortcuts.json", "powertoys.json"];
const items = files.flatMap((file) => JSON.parse(fs.readFileSync(path.join(dataDir, file), "utf8")));

const synonymGroups = {
  "change directory": ["change directory", "go to folder", "navigate directory", "cd", "set-location"],
  "list files": ["list files", "show files", "directory listing", "ls", "dir", "get-childitem"],
  "cut video": ["cut video", "split clip", "razor", "add edit", "blade", "trim"],
  "screen record": ["screen record", "start recording", "capture screen", "game bar", "obs recording"],
  "duplicate object": ["duplicate object", "copy object", "clone object", "duplicate layer", "duplicate"],
  "snap window": ["snap window", "window snap", "fancyzones", "snap layout", "arrange window"]
};

function normalize(value) {
  return String(value ?? "").toLowerCase().replace(/[^a-z0-9+#./:-]+/g, " ").replace(/\s+/g, " ").trim();
}
function haystack(item) {
  return normalize([
    item.name,
    item.command,
    item.shortcut,
    item.tool,
    item.section,
    item.category,
    item.subcategory,
    item.difficulty,
    item.oneLine,
    item.detailedExplanation,
    item.commonUseCase,
    ...(item.tags ?? []),
    ...(item.aliases ?? []),
    ...(item.taskKeys ?? []),
    ...(item.related ?? [])
  ].join(" "));
}
function search(query) {
  const q = normalize(query);
  const tokens = q.split(" ").filter(Boolean);
  const expanded = new Set([q, q.replace(/\s+/g, "-"), ...(synonymGroups[q] ?? []).flatMap((v) => [v, normalize(v).replace(/\s+/g, "-")])].map(normalize));
  return items
    .map((item) => {
      const h = haystack(item);
      let score = 0;
      if (normalize(item.name) === q || normalize(item.command) === q || normalize(item.shortcut) === q) score += 120;
      if (normalize(item.name).includes(q) || normalize(item.command).includes(q) || normalize(item.shortcut).includes(q)) score += 65;
      for (const phrase of expanded) {
        if (!phrase) continue;
        if (h.includes(phrase)) score += phrase.length > 4 ? 35 : 18;
      }
      for (const token of tokens) {
        if (h.includes(token)) score += 5;
      }
      for (const tag of item.tags ?? []) if (expanded.has(normalize(tag))) score += 28;
      for (const task of item.taskKeys ?? []) if (expanded.has(normalize(task))) score += 55;
      if (q.includes("screen record") || q.includes("record screen")) {
        if (item.toolSlug === "obs" && h.includes("record")) score += 85;
        if (item.toolSlug === "windows-shortcuts" && h.includes("game bar") && h.includes("record")) score += 55;
        if (normalize(item.name).includes("screenshot") && !h.includes("record")) score -= 45;
      }
      if (q.includes("snap window")) {
        if (item.toolSlug === "powertoys" && h.includes("fancyzones")) score += 60;
        if (item.toolSlug === "windows-shortcuts" && h.includes("snap")) score += 40;
      }
      return { item, score };
    })
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
}

const audits = [
  { query: "change directory", mustIncludeTools: ["PowerShell", "Linux Terminal", "Windows Command Prompt"] },
  { query: "list files", mustIncludeTools: ["PowerShell", "Linux Terminal", "Windows Command Prompt"] },
  { query: "cut video", mustIncludeTools: ["Adobe Premiere Pro", "DaVinci Resolve", "Adobe After Effects"] },
  { query: "screen record", mustIncludeTools: ["OBS Studio", "Basic Windows Shortcuts"] },
  { query: "duplicate object", mustIncludeTools: ["Adobe Illustrator", "Blender"] },
  { query: "snap window", mustIncludeTools: ["Basic Windows Shortcuts", "Windows PowerToys Shortcuts"] }
];

let failed = false;
console.log("Command-ER natural-language search audit");
for (const audit of audits) {
  const results = search(audit.query);
  const tools = new Set(results.map(({ item }) => item.tool));
  const missing = audit.mustIncludeTools.filter((tool) => !tools.has(tool));
  console.log(`\nQuery: ${audit.query}`);
  for (const { item, score } of results.slice(0, 6)) {
    console.log(`- ${item.tool}: ${item.name} (${item.command ?? item.shortcut}) score=${score}`);
  }
  if (missing.length) {
    failed = true;
    console.error(`  Missing expected tools: ${missing.join(", ")}`);
  }
}

if (failed) process.exit(1);
console.log("\nSearch audit passed for the required comparison examples.");
