import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";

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

function readJson(file) {
  return JSON.parse(fs.readFileSync(path.join(dataDir, file), "utf8"));
}

function loadCatalog() {
  const tools = readJson("tools.json");
  const rawSources = readJson("sources.json");
  const sources = Array.isArray(rawSources) ? rawSources : Object.entries(rawSources).map(([key, source]) => ({ key, ...source }));
  const items = sectionFiles.flatMap((file) => readJson(file));
  const coverage = readJson("coverage.json");
  return { tools, sources, items, coverage };
}

function searchText(item) {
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
    item.verificationStatus,
    item.sourceType,
    item.versionNote,
    ...(item.tags ?? []),
    ...(item.aliases ?? []),
    ...(item.taskKeys ?? []),
    ...(item.related ?? []),
    ...(item.parameters ?? []).map((param) => `${param.name ?? ""} ${param.description ?? ""}`),
    ...(item.examples ?? [])
  ]
    .filter(Boolean)
    .join(" ");
}

function databasePath() {
  const envPath = path.join(root, ".env");
  const envText = fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf8") : "";
  const match = envText.match(/DATABASE_URL\s*=\s*"?([^"\n]+)"?/);
  const value = process.env.DATABASE_URL ?? match?.[1] ?? "file:./dev.db";
  if (!value.startsWith("file:")) return path.join(root, "prisma", "dev.db");
  return path.resolve(root, "prisma", value.slice("file:".length));
}

function createFallbackSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS Tool (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      section TEXT NOT NULL,
      platform TEXT NOT NULL,
      kind TEXT NOT NULL,
      accent TEXT,
      description TEXT NOT NULL,
      createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS CommandItem (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      toolId TEXT,
      toolSlug TEXT NOT NULL,
      toolName TEXT NOT NULL,
      sectionName TEXT NOT NULL,
      kind TEXT NOT NULL,
      name TEXT NOT NULL,
      command TEXT,
      shortcut TEXT,
      platform TEXT,
      category TEXT NOT NULL,
      subcategory TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      oneLine TEXT NOT NULL,
      detailedExplanation TEXT NOT NULL,
      syntax TEXT,
      parameters TEXT,
      examples TEXT,
      commonUseCase TEXT,
      related TEXT,
      tags TEXT,
      aliases TEXT,
      taskKeys TEXT,
      sourceTitle TEXT,
      sourceUrl TEXT,
      lastReviewed TEXT,
      verificationStatus TEXT,
      sourceType TEXT,
      versionNote TEXT,
      searchText TEXT NOT NULL DEFAULT '',
      createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (toolId) REFERENCES Tool(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS Favorite (
      id TEXT PRIMARY KEY,
      itemSlug TEXT NOT NULL,
      note TEXT,
      createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS SourceReference (
      id TEXT PRIMARY KEY,
      key TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      url TEXT NOT NULL,
      createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS CoverageMetric (
      id TEXT PRIMARY KEY,
      toolSlug TEXT NOT NULL UNIQUE,
      tool TEXT NOT NULL,
      section TEXT NOT NULL,
      currentCount INTEGER NOT NULL,
      targetCount INTEGER NOT NULL,
      coveragePercent INTEGER NOT NULL,
      status TEXT NOT NULL,
      primarySourceTitle TEXT NOT NULL,
      primarySourceUrl TEXT NOT NULL,
      lastReviewed TEXT,
      knownGaps TEXT,
      notes TEXT NOT NULL,
      createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS CommandItem_toolSlug_idx ON CommandItem(toolSlug);
    CREATE INDEX IF NOT EXISTS CommandItem_category_idx ON CommandItem(category);
    CREATE INDEX IF NOT EXISTS CommandItem_difficulty_idx ON CommandItem(difficulty);
    CREATE INDEX IF NOT EXISTS CommandItem_kind_idx ON CommandItem(kind);
    CREATE VIRTUAL TABLE IF NOT EXISTS CommandItemFts USING fts5(slug, name, command, shortcut, toolName, category, subcategory, difficulty, oneLine, detailedExplanation, tags, aliases, taskKeys);
  `);
}

async function seedFtsPrisma(prisma, items) {
  try {
    await prisma.$executeRawUnsafe(`CREATE VIRTUAL TABLE IF NOT EXISTS CommandItemFts USING fts5(slug, name, command, shortcut, toolName, category, subcategory, difficulty, oneLine, detailedExplanation, tags, aliases, taskKeys)`);
    await prisma.$executeRawUnsafe(`DELETE FROM CommandItemFts`);
    for (const item of items) {
      await prisma.$executeRawUnsafe(
        `INSERT INTO CommandItemFts (slug, name, command, shortcut, toolName, category, subcategory, difficulty, oneLine, detailedExplanation, tags, aliases, taskKeys) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        item.slug,
        item.name,
        item.command ?? "",
        item.shortcut ?? "",
        item.tool,
        item.category,
        item.subcategory,
        item.difficulty,
        item.oneLine,
        item.detailedExplanation,
        (item.tags ?? []).join(" "),
        (item.aliases ?? []).join(" "),
        (item.taskKeys ?? []).join(" ")
      );
    }
    console.log(`Indexed ${items.length} rows into SQLite FTS5 virtual table CommandItemFts.`);
  } catch (error) {
    console.warn("SQLite FTS5 indexing was skipped. The app still uses the built-in weighted search engine.");
    console.warn(error instanceof Error ? error.message : error);
  }
}

async function seedWithPrisma({ tools, sources, items, coverage }) {
  const { PrismaClient } = await import("@prisma/client");
  const prisma = new PrismaClient();
  try {
    await prisma.favorite.deleteMany();
    await prisma.commandItem.deleteMany();
    await prisma.tool.deleteMany();
    if (prisma.coverageMetric) await prisma.coverageMetric.deleteMany();
    await prisma.sourceReference.deleteMany();

    for (const source of sources) await prisma.sourceReference.create({ data: source });
    if (prisma.coverageMetric) {
      for (const row of coverage) await prisma.coverageMetric.create({
        data: {
          ...row,
          lastReviewed: row.lastReviewed ? new Date(row.lastReviewed) : null,
          knownGaps: row.knownGaps ?? []
        }
      });
    }

    const toolRecords = new Map();
    for (const tool of tools) {
      const record = await prisma.tool.create({ data: tool });
      toolRecords.set(tool.slug, record);
    }

    for (const item of items) {
      const tool = toolRecords.get(item.toolSlug);
      await prisma.commandItem.create({
        data: {
          slug: item.slug,
          toolId: tool?.id,
          toolSlug: item.toolSlug,
          toolName: item.tool,
          sectionName: item.section,
          kind: item.kind,
          name: item.name,
          command: item.command,
          shortcut: item.shortcut,
          platform: item.platform,
          category: item.category,
          subcategory: item.subcategory,
          difficulty: item.difficulty,
          oneLine: item.oneLine,
          detailedExplanation: item.detailedExplanation,
          syntax: item.syntax,
          parameters: item.parameters ?? [],
          examples: item.examples ?? [],
          commonUseCase: item.commonUseCase,
          related: item.related ?? [],
          tags: item.tags ?? [],
          aliases: item.aliases ?? [],
          taskKeys: item.taskKeys ?? [],
          sourceTitle: item.sourceTitle,
          sourceUrl: item.sourceUrl,
          lastReviewed: item.lastReviewed ? new Date(item.lastReviewed) : null,
          verificationStatus: item.verificationStatus ?? null,
          sourceType: item.sourceType ?? null,
          versionNote: item.versionNote ?? null,
          searchText: searchText(item)
        }
      });
    }

    await seedFtsPrisma(prisma, items);
    console.log(`Seeded ${tools.length} tools, ${sources.length} sources, ${coverage.length} coverage rows, and ${items.length} command/shortcut/workflow items with Prisma.`);
  } finally {
    await prisma.$disconnect();
  }
}

function seedWithSqlite({ tools, sources, items, coverage }) {
  const dbPath = databasePath();
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  createFallbackSchema(db);
  db.exec("DELETE FROM Favorite; DELETE FROM CommandItemFts; DELETE FROM CommandItem; DELETE FROM Tool; DELETE FROM SourceReference; DELETE FROM CoverageMetric;");

  const insertSource = db.prepare("INSERT INTO SourceReference (id, key, title, url) VALUES (?, ?, ?, ?)");
  const insertTool = db.prepare("INSERT INTO Tool (id, slug, name, section, platform, kind, accent, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
  const insertCoverage = db.prepare("INSERT INTO CoverageMetric (id, toolSlug, tool, section, currentCount, targetCount, coveragePercent, status, primarySourceTitle, primarySourceUrl, lastReviewed, knownGaps, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
  const insertItem = db.prepare(`INSERT INTO CommandItem (
    id, slug, toolId, toolSlug, toolName, sectionName, kind, name, command, shortcut, platform, category, subcategory, difficulty,
    oneLine, detailedExplanation, syntax, parameters, examples, commonUseCase, related, tags, aliases, taskKeys, sourceTitle, sourceUrl, lastReviewed, verificationStatus, sourceType, versionNote, searchText
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  const insertFts = db.prepare("INSERT INTO CommandItemFts (slug, name, command, shortcut, toolName, category, subcategory, difficulty, oneLine, detailedExplanation, tags, aliases, taskKeys) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");

  db.exec("BEGIN TRANSACTION");
  try {
    for (const source of sources) insertSource.run(randomUUID(), source.key, source.title, source.url);
    for (const row of coverage) insertCoverage.run(randomUUID(), row.toolSlug, row.tool, row.section, row.currentCount, row.targetCount, row.coveragePercent, row.status, row.primarySourceTitle, row.primarySourceUrl, row.lastReviewed ?? null, JSON.stringify(row.knownGaps ?? []), row.notes);
    const toolIds = new Map();
    for (const tool of tools) {
      const id = randomUUID();
      toolIds.set(tool.slug, id);
      insertTool.run(id, tool.slug, tool.name, tool.section, tool.platform, tool.kind, tool.accent ?? null, tool.description);
    }
    for (const item of items) {
      insertItem.run(
        randomUUID(),
        item.slug,
        toolIds.get(item.toolSlug) ?? null,
        item.toolSlug,
        item.tool,
        item.section,
        item.kind,
        item.name,
        item.command ?? null,
        item.shortcut ?? null,
        item.platform ?? null,
        item.category,
        item.subcategory,
        item.difficulty,
        item.oneLine,
        item.detailedExplanation,
        item.syntax ?? null,
        JSON.stringify(item.parameters ?? []),
        JSON.stringify(item.examples ?? []),
        item.commonUseCase ?? null,
        JSON.stringify(item.related ?? []),
        JSON.stringify(item.tags ?? []),
        JSON.stringify(item.aliases ?? []),
        JSON.stringify(item.taskKeys ?? []),
        item.sourceTitle ?? null,
        item.sourceUrl ?? null,
        item.lastReviewed ?? null,
        item.verificationStatus ?? null,
        item.sourceType ?? null,
        item.versionNote ?? null,
        searchText(item)
      );
      insertFts.run(
        item.slug,
        item.name,
        item.command ?? "",
        item.shortcut ?? "",
        item.tool,
        item.category,
        item.subcategory,
        item.difficulty,
        item.oneLine,
        item.detailedExplanation,
        (item.tags ?? []).join(" "),
        (item.aliases ?? []).join(" "),
        (item.taskKeys ?? []).join(" ")
      );
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  } finally {
    db.close();
  }
  console.log(`Seeded ${tools.length} tools, ${sources.length} sources, ${coverage.length} coverage rows, and ${items.length} command/shortcut/workflow items into fallback SQLite database at ${dbPath}.`);
}

async function main() {
  const catalog = loadCatalog();
  try {
    await seedWithPrisma(catalog);
  } catch (error) {
    console.warn("Prisma seeding was unavailable in this environment. Falling back to direct SQLite seeding.");
    const message = error instanceof Error ? error.message.split("\n")[0] : String(error);
    console.warn(`Prisma note: ${message}`);
    seedWithSqlite(catalog);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
