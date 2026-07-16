# Command-ER v3

Command-ER is a polished, responsive command and shortcut reference app for developers, system administrators, creators, editors, designers, streamers, and power users.

V3 keeps the expanded verified catalog and adds a new bright premium UI, a mobile-friendly navigation system, mobile filter drawers, responsive card grids, improved comparison tables, and the new product identity: **Command-ER**.

## Catalog coverage

| Section | Entries |
|---|---:|
| PowerShell | 650 |
| Linux Terminal | 813 |
| Windows Command Prompt | 532 |
| Adobe Illustrator | 240 |
| Adobe Premiere Pro | 320 |
| Adobe After Effects | 260 |
| DaVinci Resolve | 290 |
| Blender | 300 |
| OBS Studio | 140 |
| Basic Windows Shortcuts | 200 |
| Windows PowerToys Shortcuts | 150 |
| **Total** | **3,895** |

The database is intentionally described as **verified and expandable**, not falsely exhaustive. PowerShell availability depends on modules, Linux command availability depends on distribution/packages, creative apps allow custom keymaps, OBS hotkeys are user-configurable, and PowerToys modules evolve over time.

## Quick start

```bash
npm install
npm run db:generate
npm run db:seed
npm run dev
```

Open the local URL shown by Next.js, normally:

```text
http://localhost:3000
```

For a fresh clone, copy the environment example first:

```bash
cp .env.example .env
```

The repository includes an `.npmrc` using the public npm registry and `ignore-scripts=true`. `npm run db:generate` tries Prisma first and then falls back to a compatible SQLite schema generator if Prisma engines are unavailable. `npm run db:seed` similarly tries Prisma and then falls back to direct SQLite seeding.

## Useful scripts

```bash
npm run dev            # Start local development server
npm run build          # Build production Next.js app
npm run start          # Start production server after build
npm run typecheck      # TypeScript checks
npm run db:generate    # Generate Prisma client and push schema; fallback SQLite schema when needed
npm run db:seed        # Import JSON catalog into SQLite through Prisma or fallback seeder
npm run db:prisma      # Prisma-only generate + db push
npm run data:validate  # Validate required fields, duplicates, tags, descriptions, sources, difficulty
npm run data:audit     # Natural-language search audit for required examples
npm run data:coverage  # Print section coverage ledger
npm run data:dedupe    # Remove exact duplicate entries if future imports create any
npm run data:sources   # Audit source URL domains and missing sources
npm run data:qa        # Run the primary data QA scripts together
```

## Required routes

```text
/
/sections
/sections/powershell
/sections/linux
/sections/windows-cmd
/sections/adobe-illustrator
/sections/adobe-premiere-pro
/sections/adobe-after-effects
/sections/davinci-resolve
/sections/blender
/sections/obs
/sections/windows-shortcuts
/sections/powertoys
/search
/compare
/favorites
/about
/items/[slug]
```

## Project structure

```text
command-er-v3/
  app/
    about/page.tsx
    compare/page.tsx
    favorites/page.tsx
    globals.css
    items/[slug]/page.tsx
    layout.tsx
    page.tsx
    search/page.tsx
    sections/[slug]/page.tsx
    sections/page.tsx
  data/
    after-effects.json
    blender.json
    cmd.json
    coverage.json
    davinci-resolve.json
    illustrator.json
    linux.json
    obs.json
    powershell.json
    powertoys.json
    premiere-pro.json
    sources.json
    tools.json
    windows-shortcuts.json
  prisma/
    schema.prisma
  scripts/
    audit-search.mjs
    coverage-report.mjs
    db-generate.mjs
    dedupe-data.mjs
    seed.mjs
    source-audit.mjs
    validate-data.mjs
  src/
    components/
      AppShell.tsx
      CategoryBadge.tsx
      CommandCard.tsx
      CommandDetail.tsx
      CompareClient.tsx
      ComparisonTable.tsx
      CopyButton.tsx
      DifficultyBadge.tsx
      EmptyState.tsx
      FavoriteButton.tsx
      FavoritesClient.tsx
      LoadingState.tsx
      SearchBar.tsx
      SearchResultsClient.tsx
      SectionCard.tsx
      SectionExplorer.tsx
      SourceBadge.tsx
      ToolIcon.tsx
      TopNav.tsx
    lib/
      catalog.ts
      search.ts
      toolVisuals.ts
      types.ts
```

## Architecture

Command-ER uses JSON as the editorial source of truth and Prisma/SQLite as an optional local database mirror.

The app renders from `data/*.json` through the Next.js App Router. This keeps local development fast and makes catalog edits reviewable in Git. Prisma and SQLite are included so the same structured data can be seeded into a database for SQL inspection, admin tooling, or future server-side search endpoints.

Core layers:

1. **Catalog layer:** one JSON file per section, plus `tools.json`, `sources.json`, and `coverage.json`.
2. **Validation layer:** scripts check required fields, duplicates, sources, tags, descriptions, difficulty, and search behavior.
3. **Database layer:** Prisma schema mirrors tools, command items, favorites, and source references. Seed scripts include fallback SQLite creation.
4. **Search layer:** weighted TypeScript search over names, command text, shortcuts, explanations, aliases, tags, categories, task keys, examples, sources, and tool names.
5. **UI layer:** reusable responsive React components for homepage cards, section filters, command cards, detail pages, comparison tables, favorites, copy buttons, coverage panels, empty states, loading states, and top navigation.

## V3 UI changes

- Product renamed from the old identity to **Command-ER**.
- Light theme is now the default.
- Top navigation is responsive and collapses into a mobile menu.
- Homepage now uses an airy hero, centered global search, bright stats cards, section cards, recent entries, quick comparisons, and coverage health.
- Section pages now use a mobile filter drawer, a sticky desktop filter rail, difficulty quick pills, and responsive command-card grids.
- Search results use responsive two-column cards on desktop and single-column cards on mobile.
- Comparison mode uses a desktop table and mobile cards so results remain readable on phones.
- Command cards now use light syntax panels instead of dark-heavy code blocks.

## Data model

Each entry in the section JSON files follows this structure:

```ts
type CommandItem = {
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
  difficulty: "Beginner" | "Intermediate" | "Advanced" | "Expert";
  oneLine: string;
  detailedExplanation: string;
  syntax?: string | null;
  parameters?: { name: string; description: string }[];
  examples?: string[];
  commonUseCase?: string | null;
  related?: string[];
  tags?: string[];
  aliases?: string[];
  taskKeys?: string[];
  sourceTitle?: string | null;
  sourceUrl?: string | null;
  lastReviewed?: string | null;
  kind: "command" | "shortcut" | "workflow";
  verificationStatus?: string | null;
  sourceType?: string | null;
  versionNote?: string | null;
};
```

## Search behavior

Search is implemented in `src/lib/search.ts` and includes weighted scoring for:

- exact command and shortcut matches
- natural-language task phrases
- aliases
- tags
- categories and subcategories
- tool names
- platform names
- examples and parameters
- related commands
- source metadata

Comparison mode uses the same index and groups high-scoring results by tool, so tasks like `change directory`, `list files`, `cut video`, `screen record`, `duplicate object`, and `snap window` can be compared across matching tools.

## Add a new command or shortcut

1. Open the relevant JSON file in `data/`.
2. Add an object using the `CommandItem` schema.
3. Include `sourceTitle`, `sourceUrl`, `lastReviewed`, `tags`, `aliases`, and `taskKeys` whenever possible.
4. Run:

```bash
npm run data:validate
npm run data:audit
npm run db:seed
```

## Add a new section

1. Add metadata to `data/tools.json`.
2. Create a new section file in `data/`.
3. Register the file in `src/lib/catalog.ts`, `scripts/seed.mjs`, and `scripts/validate-data.mjs`.
4. Add source metadata to `data/sources.json`.
5. Add a coverage object to `data/coverage.json`.
6. Add a visual entry to `src/lib/toolVisuals.ts` and optionally `src/components/ToolIcon.tsx`.
7. Run validation, source audit, search audit, seed, typecheck, and build.

## Deployment

### Vercel

```bash
npm install
npm run build
```

Deploy the repository as a standard Next.js app. The UI can render from JSON without a runtime database. If you want database-backed local inspection or future admin flows, set `DATABASE_URL`, then run:

```bash
npm run db:generate
npm run db:seed
```

### Node server

```bash
npm install
npm run db:generate
npm run db:seed
npm run build
npm run start
```

## Final checklist

- Product renamed to Command-ER.
- Bright light UI implemented.
- Dark mode remains available by toggle.
- Mobile navigation added.
- Mobile section filters added.
- Mobile comparison cards added.
- Homepage, section, search, compare, favorites, about, and detail pages updated.
- 11 required sections included.
- 3,895 catalog entries included.
- Coverage ledger included.
- Source references included.
- Search and comparison logic included.
- Favorites and copy-to-clipboard included.
- Prisma/SQLite schema and fallback seed workflow included.
- GitHub-ready project structure included.
