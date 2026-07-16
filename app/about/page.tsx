import { getCoverage, getSources, getStats } from "@/lib/catalog";

export default function AboutPage() {
  const stats = getStats();
  const sources = getSources();
  const coverage = getCoverage();
  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-white/80 p-5 shadow-premium ring-1 ring-slate-200/70 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-900/80 dark:ring-slate-800 sm:p-8">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_12%_0%,rgba(59,130,246,.16),transparent_32%),radial-gradient(circle_at_92%_10%,rgba(20,184,166,.14),transparent_32%)]" />
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-blue-700 dark:text-blue-300">About Command-ER</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-5xl">A structured, extensible command reference workspace</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600 dark:text-slate-300 sm:text-lg sm:leading-8">Command-ER stores data in admin-friendly JSON files, validates every entry, mirrors the catalog into Prisma/SQLite, and uses a weighted natural-language search engine for command text, shortcut keys, tags, aliases, task keys, tools, categories, and explanations. V3 adds the new brand, lighter UI, and mobile-first interface polish.</p>
      </section>
      <div className="grid gap-5 lg:grid-cols-3">
        <Info title="Catalog depth" body={`${stats.totalItems.toLocaleString()} entries across ${stats.totalTools} tools and ${stats.categoryCount} tool/category pairs, including ${stats.expertCount.toLocaleString()} expert-level items.`} />
        <Info title="Search model" body="Weighted lexical search boosts exact command/shortcut matches, tool and category matches, aliases, tags, natural-language task keys, and synonym groups for comparisons." />
        <Info title="Data governance" body="Validation scripts report missing descriptions, categories, difficulty levels, source URLs, duplicate entries, weak details, and schema formatting issues." />
      </div>
      <section className="rounded-[1.75rem] border border-slate-200 bg-white/90 p-5 shadow-card dark:border-slate-800 dark:bg-slate-900/90 sm:p-6">
        <h2 className="text-2xl font-semibold tracking-tight">Coverage ledger</h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">The database is large and source-attributed, but not falsely presented as exhaustive where modules, keymaps, optional plugins, or versions change behavior.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {coverage.map((entry) => (
            <div key={entry.toolSlug} className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200 dark:bg-slate-950/60 dark:ring-slate-800">
              <div className="flex items-center justify-between gap-2"><strong>{entry.tool}</strong><span className="text-xs text-slate-500">{entry.currentCount}/{entry.targetCount}</span></div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-teal-400 to-blue-500" style={{ width: `${Math.min(100, entry.coveragePercent)}%` }} /></div>
              <p className="mt-3 text-xs text-slate-500">{entry.knownGaps[0]}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[1.75rem] border border-slate-200 bg-white/90 p-5 shadow-card dark:border-slate-800 dark:bg-slate-900/90 sm:p-6">
        <h2 className="text-2xl font-semibold tracking-tight">Primary references</h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Official documentation is prioritized; trusted secondary references are used only when official sources do not cover common usage patterns.</p>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {sources.map((source) => (
            <a key={source.key} href={source.url} target="_blank" rel="noreferrer" className="rounded-2xl border border-slate-200 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/60 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-blue-500 dark:hover:bg-blue-400/10">
              <span className="font-semibold text-slate-950 dark:text-white">{source.title}</span>
              <span className="mt-1 block truncate text-xs text-slate-500">{source.url}</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}

function Info({ title, body }: { title: string; body: string }) {
  return <div className="rounded-[1.75rem] border border-slate-200 bg-white/90 p-5 shadow-card dark:border-slate-800 dark:bg-slate-900/90 sm:p-6"><h2 className="text-xl font-semibold tracking-tight">{title}</h2><p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">{body}</p></div>;
}
