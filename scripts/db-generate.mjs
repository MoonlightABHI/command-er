import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

function databasePath() {
  const envPath = path.join(root, ".env");
  const envText = fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf8") : "";
  const match = envText.match(/DATABASE_URL\s*=\s*"?([^"\n]+)"?/);
  const value = process.env.DATABASE_URL ?? match?.[1] ?? "file:./dev.db";
  if (!value.startsWith("file:")) return path.join(root, "prisma", "dev.db");
  const fileValue = value.slice("file:".length);
  return path.resolve(root, "prisma", fileValue);
}

function fallbackGenerate() {
  const dbPath = databasePath();
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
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
  db.close();
  console.log(`Created fallback SQLite schema at ${dbPath}`);
}

function runPrisma(args) {
  const localBinary = process.platform === "win32"
    ? path.join(root, "node_modules", ".bin", "prisma.cmd")
    : path.join(root, "node_modules", ".bin", "prisma");

  if (!fs.existsSync(localBinary)) {
    return {
      status: 1,
      stdout: "",
      stderr: "Local Prisma binary was not found. Run npm install first, or use the fallback SQLite schema."
    };
  }

  return spawnSync(localBinary, args, {
    cwd: root,
    encoding: "utf8",
    stdio: "pipe",
    shell: process.platform === "win32",
    timeout: 60000
  });
}

const generate = runPrisma(["generate"]);
const push = generate.status === 0 ? runPrisma(["db", "push"]) : { status: 1, stderr: generate.stderr, stdout: generate.stdout };

if (generate.status === 0 && push.status === 0) {
  const output = `${generate.stdout ?? ""}${push.stdout ?? ""}`.trim();
  if (output) console.log(output);
  process.exit(0);
}

const failureText = `${generate.stderr ?? ""}${push.stderr ?? ""}${generate.stdout ?? ""}${push.stdout ?? ""}`.split("\n").find(Boolean);
console.warn("Prisma engine generation/push did not complete in this environment. Falling back to a compatible SQLite schema so local data workflows still run.");
if (failureText) console.warn(`Prisma note: ${failureText}`);
fallbackGenerate();
