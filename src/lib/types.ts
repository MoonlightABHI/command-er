export type Difficulty = "Beginner" | "Intermediate" | "Advanced" | "Expert";
export type ItemKind = "command" | "shortcut" | "workflow";

export type Parameter = {
  name: string;
  description: string;
};

export type Tool = {
  slug: string;
  name: string;
  section: string;
  platform: string;
  kind: string;
  accent?: string;
  description: string;
};

export type CommandItem = {
  slug: string;
  toolSlug: string;
  tool: string;
  section: string;
  name: string;
  command?: string | null;
  shortcut?: string | null;
  platform?: string | null;
  category: string;
  subcategory: string;
  difficulty: Difficulty;
  oneLine: string;
  detailedExplanation: string;
  syntax?: string | null;
  parameters?: Parameter[];
  examples?: string[];
  commonUseCase?: string | null;
  related?: string[];
  tags?: string[];
  aliases?: string[];
  taskKeys?: string[];
  sourceTitle?: string | null;
  sourceUrl?: string | null;
  lastReviewed?: string | null;
  kind: ItemKind;
  verificationStatus?: string | null;
  sourceType?: string | null;
  versionNote?: string | null;
};

export type CoverageMetric = {
  toolSlug: string;
  tool: string;
  section: string;
  currentCount: number;
  targetCount: number;
  coveragePercent: number;
  status: string;
  primarySourceTitle: string;
  primarySourceUrl: string;
  lastReviewed: string;
  knownGaps: string[];
  notes: string;
};

export type SourceReference = {
  key: string;
  title: string;
  url: string;
};

export type Stats = {
  totalTools: number;
  totalItems: number;
  commandCount: number;
  shortcutCount: number;
  categoryCount: number;
  expertCount: number;
};

export type SearchOptions = {
  toolSlug?: string;
  difficulty?: string;
  category?: string;
  tag?: string;
  limit?: number;
};

export type SearchResult = {
  item: CommandItem;
  score: number;
  reasons: string[];
};
