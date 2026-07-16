"use client";

import { useMemo, useState } from "react";
import type { CommandItem, CoverageMetric, Tool } from "@/lib/types";
import { searchCatalog, uniqueSorted } from "@/lib/search";
import { CommandCard } from "./CommandCard";
import { EmptyState } from "./EmptyState";

const difficulties = ["All", "Beginner", "Intermediate", "Advanced", "Expert"];

const iconBySlug: Record<string, string> = {
  powershell: ">_",
  linux: "🐧",
  "windows-cmd": "C:\\",
  "adobe-illustrator": "Ai",
  "adobe-premiere-pro": "Pr",
  "adobe-after-effects": "Ae",
  "davinci-resolve": "◈",
  blender: "◎",
  obs: "◌",
  "windows-shortcuts": "⊞",
  powertoys: "▣"
};

export function SectionExplorer({ tool, items, coverage }: { tool: Tool; items: CommandItem[]; coverage?: CoverageMetric }) {
  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState("All");
  const [category, setCategory] = useState("All");
  const [tag, setTag] = useState("All");
  const [visibleCount, setVisibleCount] = useState(72);
  const categories = useMemo(() => ["All", ...uniqueSorted(items.map((item) => item.category))], [items]);
  const tags = useMemo(() => ["All", ...uniqueSorted(items.flatMap((item) => item.tags ?? [])).slice(0, 48)], [items]);

  const results = useMemo(
    () => searchCatalog(items, query, { difficulty, category, tag, limit: 1200 }),
    [items, query, difficulty, category, tag]
  );
  const visibleResults = results.slice(0, visibleCount);

  const counts = useMemo(() => ({
    Beginner: items.filter((item) => item.difficulty === "Beginner").length,
    Intermediate: items.filter((item) => item.difficulty === "Intermediate").length,
    Advanced: items.filter((item) => item.difficulty === "Advanced").length,
    Expert: items.filter((item) => item.difficulty === "Expert").length
  }), [items]);

  function clearFilters() {
    setQuery("");
    setDifficulty("All");
    setCategory("All");
    setTag("All");
    setVisibleCount(72);
  }

  function updateDifficulty(value: string) {
    setDifficulty(value);
    setVisibleCount(72);
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <section className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white/90 p-5 shadow-[0_24px_90px_-60px_rgba(15,23,42,0.55)] ring-1 ring-white/70 dark:border-slate-800 dark:bg-slate-900/90 dark:ring-slate-800 sm:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_84%_0%,rgba(129,140,248,0.16),transparent_34%),radial-gradient(circle_at_8%_0%,rgba(14,165,233,0.12),transparent_28%)]" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-start">
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-[1.35rem] bg-gradient-to-br from-slate-950 to-slate-800 text-lg font-black text-cyan-200 shadow-sm ring-1 ring-slate-200 dark:from-white dark:to-slate-100 dark:text-slate-950 dark:ring-white/20">{iconBySlug[tool.slug] ?? tool.name.slice(0, 2)}</span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-blue-700 ring-1 ring-blue-100 dark:bg-blue-400/10 dark:text-blue-200 dark:ring-blue-400/20">{tool.platform}</span>
                <span className="rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-slate-500 ring-1 ring-slate-200 dark:bg-slate-950/40 dark:text-slate-300 dark:ring-slate-800">{items.length.toLocaleString()} entries</span>
              </div>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-5xl">{tool.name}</h1>
              <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600 dark:text-slate-300 sm:text-lg sm:leading-8">{tool.description}</p>
              <div className="mt-5 max-w-3xl">
                <label htmlFor="section-search" className="sr-only">Search {tool.name}</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">⌕</span>
                  <input
                    id="section-search"
                    value={query}
                    onChange={(event) => { setQuery(event.target.value); setVisibleCount(72); }}
                    placeholder={`Search ${tool.name} commands, shortcuts, workflows...`}
                    className="h-12 w-full rounded-2xl border border-slate-200 bg-white/95 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10 dark:border-slate-800 dark:bg-slate-950/90"
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4 lg:w-[34rem]">
            {(["Beginner", "Intermediate", "Advanced", "Expert"] as const).map((level) => <Stat key={level} label={level} value={counts[level]} />)}
          </div>
        </div>
      </section>

      {coverage ? <CoveragePanel coverage={coverage} /> : null}

      <div className="grid gap-5 lg:grid-cols-[18rem_1fr] xl:grid-cols-[20rem_1fr]">
        <details className="rounded-[1.5rem] border border-slate-200 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/90 sm:p-5 lg:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-slate-900 marker:hidden dark:text-slate-100">
            Filters and tags
            <span className="text-slate-400">›</span>
          </summary>
          <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
            <FilterGroup label="Difficulty" values={difficulties} selected={difficulty} onSelect={updateDifficulty} />
            <FilterGroup label="Category" values={categories} selected={category} onSelect={(value) => { setCategory(value); setVisibleCount(72); }} compact />
            <FilterGroup label="Tags" values={tags} selected={tag} onSelect={(value) => { setTag(value); setVisibleCount(72); }} compact />
            <button type="button" onClick={clearFilters} className="mt-5 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-blue-500/40 dark:hover:bg-blue-400/10 dark:hover:text-blue-200">Clear filters</button>
          </div>
        </details>

        <aside className="hidden h-fit rounded-[1.5rem] border border-slate-200 bg-white/90 p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90 lg:sticky lg:top-24 lg:block">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold tracking-tight text-slate-950 dark:text-white">Filter commands</h2>
            <button type="button" onClick={clearFilters} className="text-xs font-semibold text-blue-700 hover:text-blue-900 dark:text-blue-300 dark:hover:text-blue-100">Reset</button>
          </div>
          <FilterGroup label="Difficulty" values={difficulties} selected={difficulty} onSelect={updateDifficulty} />
          <FilterGroup label="Category" values={categories} selected={category} onSelect={(value) => { setCategory(value); setVisibleCount(72); }} compact />
          <FilterGroup label="Tags" values={tags} selected={tag} onSelect={(value) => { setTag(value); setVisibleCount(72); }} compact />
          <p className="mt-5 rounded-2xl bg-blue-50 p-3 text-xs leading-5 text-blue-800 ring-1 ring-blue-100 dark:bg-blue-400/10 dark:text-blue-200 dark:ring-blue-400/20">Search supports command text, shortcut keys, meaning, aliases, tags, source titles, categories, and task keys.</p>
        </aside>

        <section className="min-w-0 space-y-4">
          <div className="flex flex-col gap-3 rounded-[1.35rem] border border-slate-200 bg-white/80 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400"><strong className="text-slate-950 dark:text-white">{results.length.toLocaleString()}</strong> matches from {items.length.toLocaleString()} verified entries</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Showing {visibleResults.length.toLocaleString()} results. Use filters or search to narrow large sections.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {difficulties.slice(1).map((level) => (
                <button key={level} type="button" onClick={() => updateDifficulty(level)} className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${difficulty === level ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950" : "bg-slate-50 text-slate-600 ring-1 ring-slate-200 hover:bg-blue-50 hover:text-blue-700 dark:bg-slate-950 dark:text-slate-300 dark:ring-slate-800 dark:hover:bg-blue-400/10 dark:hover:text-blue-200"}`}>{level}</button>
              ))}
            </div>
          </div>

          {results.length ? (
            <>
              <div className="grid gap-4 xl:grid-cols-2 2xl:grid-cols-3">
                {visibleResults.map((result) => <CommandCard key={result.item.slug} item={result.item} score={query ? result.score : undefined} reasons={query ? result.reasons : undefined} />)}
              </div>
              {visibleResults.length < results.length ? (
                <div className="flex justify-center pt-3">
                  <button type="button" onClick={() => setVisibleCount((value) => value + 72)} className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-500/40 dark:hover:bg-blue-400/10 dark:hover:text-blue-200">
                    Load more results
                  </button>
                </div>
              ) : null}
            </>
          ) : (
            <EmptyState title="No matching entries" description="Try clearing a tag filter or searching a broader task such as edit, export, permission, network, render, duplicate, or window." />
          )}
        </section>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return <button type="button" className="rounded-2xl bg-white/80 p-3 text-center ring-1 ring-slate-200 dark:bg-slate-950/50 dark:ring-slate-800"><strong className="block text-xl text-slate-950 dark:text-white">{value.toLocaleString()}</strong><span className="text-xs text-slate-500">{label}</span></button>;
}

function FilterGroup({ label, values, selected, onSelect, compact = false }: { label: string; values: string[]; selected: string; onSelect: (value: string) => void; compact?: boolean }) {
  return (
    <div className="mt-5">
      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{label}</p>
      <div className={`mt-2 flex flex-wrap gap-2 ${compact ? "max-h-44 overflow-y-auto pr-1" : ""}`}>
        {values.map((value) => (
          <button key={value} type="button" onClick={() => onSelect(value)} className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${selected === value ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950" : "bg-slate-50 text-slate-600 ring-1 ring-slate-200 hover:bg-blue-50 hover:text-blue-700 dark:bg-slate-950 dark:text-slate-300 dark:ring-slate-800 dark:hover:bg-blue-400/10 dark:hover:text-blue-200"}`}>
            {value}
          </button>
        ))}
      </div>
    </div>
  );
}

function CoveragePanel({ coverage }: { coverage: CoverageMetric }) {
  const pct = Math.min(100, coverage.coveragePercent);
  return (
    <section className="rounded-[1.5rem] border border-blue-100 bg-gradient-to-br from-blue-50/90 to-white/80 p-5 shadow-sm dark:border-blue-400/20 dark:from-blue-400/10 dark:to-slate-900/80 sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-blue-700 dark:text-blue-300">Coverage ledger</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">{coverage.currentCount.toLocaleString()} verified entries / target {coverage.targetCount.toLocaleString()}</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">{coverage.notes}</p>
        </div>
        <div className="min-w-52 rounded-3xl bg-white/80 p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-950/50 dark:ring-slate-800">
          <div className="flex items-center justify-between text-sm font-semibold">
            <span>{coverage.status.replace(/-/g, " ")}</span>
            <span>{pct}%</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-600" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-3 text-xs text-slate-500">Primary source: <a className="font-semibold text-blue-700 dark:text-blue-300" href={coverage.primarySourceUrl} target="_blank" rel="noreferrer">{coverage.primarySourceTitle}</a></p>
        </div>
      </div>
      {coverage.knownGaps.length ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {coverage.knownGaps.slice(0, 6).map((gap) => <span key={gap} className="rounded-full bg-white/80 px-3 py-1 text-xs font-medium text-slate-600 ring-1 ring-blue-100 dark:bg-slate-950/50 dark:text-slate-300 dark:ring-blue-400/20">{gap}</span>)}
        </div>
      ) : null}
    </section>
  );
}
