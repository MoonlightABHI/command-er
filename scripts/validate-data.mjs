import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const dataDir = path.join(root, "data");
const sectionFiles = [
  "powershell.json",
  "linux.json",
  "cmd.json",
  "illustrator.json",
  "premiere-pro.json",
  "after-effects.json",
  "davinci-resolve.json",
  "blender.json",
  "obs.json",
  "windows-shortcuts.json",
  "powertoys.json"
];
const allowedDifficulty = new Set(["Beginner", "Intermediate", "Advanced", "Expert"]);
const required = [
  "slug",
  "toolSlug",
  "tool",
  "section",
  "name",
  "category",
  "subcategory",
  "difficulty",
  "oneLine",
  "detailedExplanation",
  "commonUseCase",
  "sourceUrl",
  "lastReviewed",
  "kind"
];

const errors = [];
const warnings = [];
const duplicateKeys = new Map();
const totals = { files: 0, items: 0, commands: 0, shortcuts: 0, categories: new Set(), tags: new Set() };

function isHttpUrl(value) {
  return typeof value === "string" && /^https?:\/\//i.test(value);
}

function readJson(file) {
  const text = fs.readFileSync(path.join(dataDir, file), "utf8");
  return JSON.parse(text);
}

for (const file of sectionFiles) {
  totals.files += 1;
  const items = readJson(file);
  if (!Array.isArray(items)) {
    errors.push(`${file}: expected an array`);
    continue;
  }
  if (items.length < 25) warnings.push(`${file}: contains only ${items.length} entries; consider expanding this section`);

  for (const [index, item] of items.entries()) {
    totals.items += 1;
    const label = `${file}[${index}] ${item.slug ?? item.name ?? "<unknown>"}`;

    for (const field of required) {
      if (item[field] === undefined || item[field] === null || item[field] === "") {
        errors.push(`${label}: missing ${field}`);
      }
    }

    if (!item.command && !item.shortcut) errors.push(`${label}: must contain either command or shortcut`);
    if (!allowedDifficulty.has(item.difficulty)) errors.push(`${label}: invalid difficulty ${item.difficulty}`);
    if (!Array.isArray(item.tags) || item.tags.length === 0) errors.push(`${label}: missing tags`);
    if (!Array.isArray(item.related)) warnings.push(`${label}: related should be an array`);
    if (!Array.isArray(item.aliases)) warnings.push(`${label}: aliases should be an array`);
    if (!Array.isArray(item.taskKeys)) warnings.push(`${label}: taskKeys should be an array`);
    if (!isHttpUrl(item.sourceUrl)) errors.push(`${label}: sourceUrl must be an http(s) URL`);
    if ((item.oneLine ?? "").length < 18) warnings.push(`${label}: oneLine is very short`);
    if ((item.detailedExplanation ?? "").length < 80) warnings.push(`${label}: detailedExplanation is thin`);

    totals.categories.add(`${item.toolSlug}:${item.category}`);
    for (const tag of item.tags ?? []) totals.tags.add(String(tag));
    if (item.command) totals.commands += 1;
    if (item.shortcut) totals.shortcuts += 1;

    const duplicateKey = [item.toolSlug, item.name, item.command ?? "", item.shortcut ?? "", item.category].join("|").toLowerCase();
    if (duplicateKeys.has(duplicateKey)) {
      errors.push(`${label}: duplicate of ${duplicateKeys.get(duplicateKey)}`);
    } else {
      duplicateKeys.set(duplicateKey, label);
    }
  }
}

const tools = readJson("tools.json");
const toolSlugs = new Set(tools.map((tool) => tool.slug));
for (const file of sectionFiles) {
  const items = readJson(file);
  for (const item of items) {
    if (!toolSlugs.has(item.toolSlug)) errors.push(`${file}:${item.slug}: toolSlug not found in tools.json`);
  }
}

console.log("Command-ER data validation");
console.log(`Files: ${totals.files}`);
console.log(`Items: ${totals.items}`);
console.log(`Command-bearing entries: ${totals.commands}`);
console.log(`Shortcut-bearing entries: ${totals.shortcuts}`);
console.log(`Tool/category pairs: ${totals.categories.size}`);
console.log(`Unique tags: ${totals.tags.size}`);

if (warnings.length) {
  console.log(`\nWarnings (${warnings.length}):`);
  for (const warning of warnings.slice(0, 40)) console.log(`- ${warning}`);
  if (warnings.length > 40) console.log(`- ... ${warnings.length - 40} more warnings`);
}

if (errors.length) {
  console.error(`\nErrors (${errors.length}):`);
  for (const error of errors.slice(0, 80)) console.error(`- ${error}`);
  if (errors.length > 80) console.error(`- ... ${errors.length - 80} more errors`);
  process.exit(1);
}

console.log("\nValidation passed. No blocking data-quality issues were found.");
