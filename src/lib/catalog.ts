import fs from "node:fs";
import path from "node:path";
import type { CommandItem, CoverageMetric, SourceReference, Stats, Tool } from "./types";

const root = process.cwd();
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

function readJson<T>(file: string): T {
  const fullPath = path.join(dataDir, file);
  return JSON.parse(fs.readFileSync(fullPath, "utf8")) as T;
}

let cachedTools: Tool[] | null = null;
let cachedItems: CommandItem[] | null = null;
let cachedSources: SourceReference[] | null = null;
let cachedCoverage: CoverageMetric[] | null = null;

export function getTools(): Tool[] {
  cachedTools ??= readJson<Tool[]>("tools.json");
  return cachedTools;
}

export function getSources(): SourceReference[] {
  if (!cachedSources) {
    const raw = readJson<Record<string, Omit<SourceReference, "key">>>("sources.json");
    cachedSources = Object.entries(raw).map(([key, source]) => ({ key, ...source }));
  }
  return cachedSources;
}

export function getAllItems(): CommandItem[] {
  cachedItems ??= sectionFiles.flatMap((file) => readJson<CommandItem[]>(file));
  return cachedItems;
}

export function getCoverage(): CoverageMetric[] {
  cachedCoverage ??= readJson<CoverageMetric[]>("coverage.json");
  return cachedCoverage;
}

export function getCoverageByTool(slug: string): CoverageMetric | undefined {
  return getCoverage().find((entry) => entry.toolSlug === slug);
}

export function getTool(slug: string): Tool | undefined {
  return getTools().find((tool) => tool.slug === slug);
}

export function getItemsByTool(slug: string): CommandItem[] {
  return getAllItems().filter((item) => item.toolSlug === slug);
}

export function getItem(slug: string): CommandItem | undefined {
  return getAllItems().find((item) => item.slug === slug);
}

export function getRelatedItems(item: CommandItem, limit = 6): CommandItem[] {
  const relatedNames = new Set((item.related ?? []).map((value) => value.toLowerCase()));
  const taskKeys = new Set((item.taskKeys ?? []).map((value) => value.toLowerCase()));
  return getAllItems()
    .filter((candidate) => candidate.slug !== item.slug)
    .map((candidate) => {
      let score = 0;
      if (candidate.toolSlug === item.toolSlug) score += 2;
      if (candidate.category === item.category) score += 2;
      if (relatedNames.has(candidate.name.toLowerCase()) || relatedNames.has((candidate.command ?? "").toLowerCase()) || relatedNames.has((candidate.shortcut ?? "").toLowerCase())) score += 8;
      for (const key of candidate.taskKeys ?? []) if (taskKeys.has(key.toLowerCase())) score += 3;
      return { candidate, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}

export function getStats(): Stats {
  const tools = getTools();
  const items = getAllItems();
  return {
    totalTools: tools.length,
    totalItems: items.length,
    commandCount: items.filter((item) => item.command).length,
    shortcutCount: items.filter((item) => item.shortcut).length,
    categoryCount: new Set(items.map((item) => `${item.toolSlug}:${item.category}`)).size,
    expertCount: items.filter((item) => item.difficulty === "Expert").length
  };
}

export function getRecentItems(limit = 12): CommandItem[] {
  return [...getAllItems()]
    .sort((a, b) => `${b.lastReviewed ?? ""}${b.slug}`.localeCompare(`${a.lastReviewed ?? ""}${a.slug}`))
    .slice(0, limit);
}

export const popularSearches = [
  "change directory",
  "list files",
  "cut video",
  "screen record",
  "duplicate object",
  "snap window",
  "network diagnostics",
  "render export",
  "keyframes",
  "permissions"
];

export const comparisonExamples = [
  "Change directory",
  "List files",
  "Cut video",
  "Duplicate object",
  "Snap window",
  "Start recording"
];
