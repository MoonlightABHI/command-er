import type { CommandItem, SearchOptions, SearchResult } from "./types";

const synonymGroups: Record<string, string[]> = {
  "change directory": ["change directory", "go to folder", "navigate directory", "cd", "set-location", "working directory", "folder navigation"],
  "list files": ["list files", "show files", "directory listing", "ls", "dir", "get-childitem", "show folder contents"],
  "cut video": ["cut video", "split clip", "razor", "add edit", "blade", "trim", "edit point", "cut page"],
  "screen record": ["screen record", "start recording", "capture screen", "record game", "game bar", "obs recording", "replay buffer"],
  "duplicate object": ["duplicate object", "copy object", "clone object", "duplicate layer", "duplicate", "alt drag"],
  "snap window": ["snap window", "window snap", "snap layout", "fancyzones", "arrange window", "zone window"],
  "permissions": ["permissions", "chmod", "chown", "icacls", "access control", "security"],
  "network diagnostics": ["network diagnostics", "ping", "traceroute", "tracert", "ipconfig", "test-netconnection", "ss", "netstat"],
  "render export": ["render export", "export", "media encoder", "deliver", "render", "output"],
  "keyframes": ["keyframes", "animation", "graph editor", "interpolation", "timeline animation"],
  "start recording": ["start recording", "record", "recording", "screen record", "obs", "game bar"]
};

const difficultyWeight: Record<string, number> = {
  Beginner: 1,
  Intermediate: 1.04,
  Advanced: 1.08,
  Expert: 1.12
};

export function normalize(value: unknown): string {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9+#./:_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function compact(item: CommandItem): string {
  return [
    item.name,
    item.command,
    item.shortcut,
    item.tool,
    item.section,
    item.platform,
    item.category,
    item.subcategory,
    item.difficulty,
    item.oneLine,
    item.detailedExplanation,
    item.syntax,
    item.commonUseCase,
    item.sourceTitle,
    ...(item.tags ?? []),
    ...(item.aliases ?? []),
    ...(item.taskKeys ?? []),
    ...(item.related ?? []),
    ...(item.parameters ?? []).map((param) => `${param.name} ${param.description}`),
    ...(item.examples ?? [])
  ]
    .filter(Boolean)
    .join(" ");
}

function expandedPhrases(query: string): Set<string> {
  const q = normalize(query);
  const phrases = new Set<string>([q, q.replace(/\s+/g, "-")]);
  for (const [key, values] of Object.entries(synonymGroups)) {
    const normalizedKey = normalize(key);
    if (normalizedKey === q || normalizedKey.includes(q) || q.includes(normalizedKey) || values.some((value) => normalize(value) === q || normalize(value).includes(q) || q.includes(normalize(value)))) {
      phrases.add(normalizedKey);
      phrases.add(normalizedKey.replace(/\s+/g, "-"));
      for (const value of values) {
        const normalizedValue = normalize(value);
        phrases.add(normalizedValue);
        phrases.add(normalizedValue.replace(/\s+/g, "-"));
      }
    }
  }
  return phrases;
}

export function scoreItem(item: CommandItem, query: string): SearchResult {
  const normalizedQuery = normalize(query);
  const tokens = normalizedQuery.split(" ").filter(Boolean);
  const phrases = expandedPhrases(query);
  const h = normalize(compact(item));
  const name = normalize(item.name);
  const command = normalize(item.command);
  const shortcut = normalize(item.shortcut);
  const tool = normalize(item.tool);
  const category = normalize(item.category);
  const subcategory = normalize(item.subcategory);
  const tags = (item.tags ?? []).map(normalize);
  const aliases = (item.aliases ?? []).map(normalize);
  const taskKeys = (item.taskKeys ?? []).map(normalize);
  const reasons: string[] = [];
  let score = 0;

  if (!normalizedQuery) return { item, score: 1, reasons: ["recently reviewed"] };

  if ([name, command, shortcut].includes(normalizedQuery)) {
    score += 140;
    reasons.push("exact command/shortcut/name match");
  }
  if (name.includes(normalizedQuery) || command.includes(normalizedQuery) || shortcut.includes(normalizedQuery)) {
    score += 72;
    reasons.push("title or command match");
  }
  if (tool.includes(normalizedQuery)) {
    score += 35;
    reasons.push("tool match");
  }
  if (category.includes(normalizedQuery) || subcategory.includes(normalizedQuery)) {
    score += 25;
    reasons.push("category match");
  }

  for (const phrase of phrases) {
    if (!phrase) continue;
    if (taskKeys.includes(phrase)) {
      score += 70;
      reasons.push(`task match: ${phrase}`);
    }
    if (tags.includes(phrase) || aliases.includes(phrase)) {
      score += 42;
      reasons.push(`tag or alias match: ${phrase}`);
    }
    if (h.includes(phrase)) {
      score += phrase.length > 4 ? 30 : 12;
    }
  }

  for (const token of tokens) {
    if (!token) continue;
    if (name.includes(token) || command.includes(token) || shortcut.includes(token)) score += 12;
    if (tool.includes(token) || category.includes(token) || subcategory.includes(token)) score += 7;
    if (tags.some((tag) => tag.includes(token)) || aliases.some((alias) => alias.includes(token)) || taskKeys.some((key) => key.includes(token))) score += 10;
    if (h.includes(token)) score += 4;
  }

  // Product-level intent boosts keep broad natural-language queries useful when
  // multiple words overlap with adjacent concepts such as screenshots vs recording.
  if (normalizedQuery.includes("screen record") || normalizedQuery.includes("record screen")) {
    if (item.toolSlug === "obs" && h.includes("record")) score += 85;
    if (item.toolSlug === "windows-shortcuts" && h.includes("game bar") && h.includes("record")) score += 55;
    if (name.includes("screenshot") && !h.includes("record")) score -= 45;
  }
  if (normalizedQuery.includes("cut video") || normalizedQuery.includes("split clip")) {
    if (["adobe-premiere-pro", "davinci-resolve", "adobe-after-effects"].includes(item.toolSlug)) score += 35;
    if (/(razor|blade|split|add edit)/.test(h)) score += 35;
  }
  if (normalizedQuery.includes("snap window")) {
    if (item.toolSlug === "powertoys" && h.includes("fancyzones")) score += 60;
    if (item.toolSlug === "windows-shortcuts" && h.includes("snap")) score += 40;
  }

  score = Math.round(score * (difficultyWeight[item.difficulty] ?? 1));
  return { item, score, reasons: Array.from(new Set(reasons)).slice(0, 4) };
}

export function searchCatalog(items: CommandItem[], query: string, options: SearchOptions = {}): SearchResult[] {
  const filtered = items.filter((item) => {
    if (options.toolSlug && item.toolSlug !== options.toolSlug) return false;
    if (options.difficulty && options.difficulty !== "All" && item.difficulty !== options.difficulty) return false;
    if (options.category && options.category !== "All" && item.category !== options.category) return false;
    if (options.tag && options.tag !== "All" && !(item.tags ?? []).includes(options.tag)) return false;
    return true;
  });
  const scored = filtered.map((item) => scoreItem(item, query));
  return scored
    .filter((result) => (query ? result.score > 0 : true))
    .sort((a, b) => b.score - a.score || a.item.tool.localeCompare(b.item.tool) || a.item.name.localeCompare(b.item.name))
    .slice(0, options.limit ?? 250);
}

export function compareByTask(items: CommandItem[], query: string) {
  const results = searchCatalog(items, query, { limit: 120 }).filter((result) => result.score > 20);
  const grouped = new Map<string, SearchResult[]>();
  for (const result of results) {
    const key = result.item.toolSlug;
    grouped.set(key, [...(grouped.get(key) ?? []), result]);
  }
  return Array.from(grouped.entries())
    .map(([toolSlug, entries]) => ({
      toolSlug,
      tool: entries[0]?.item.tool ?? toolSlug,
      entries: entries.slice(0, 5),
      topScore: entries[0]?.score ?? 0
    }))
    .sort((a, b) => b.topScore - a.topScore || a.tool.localeCompare(b.tool));
}

export function uniqueSorted(values: Array<string | null | undefined>): string[] {
  return Array.from(new Set(values.filter((value): value is string => Boolean(value)))).sort((a, b) => a.localeCompare(b));
}
