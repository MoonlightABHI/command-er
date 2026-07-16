"use client";

import { useMemo, useState } from "react";
import type { CommandItem, Tool } from "@/lib/types";
import { searchCatalog, uniqueSorted } from "@/lib/search";
import { CommandCard } from "./CommandCard";
import { EmptyState } from "./EmptyState";

export function SearchResultsClient({ items, tools, initialQuery = "", initialSection = "" }: { items: CommandItem[]; tools: Tool[]; initialQuery?: string; initialSection?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [toolSlug, setToolSlug] = useState(initialSection || "All");
  const [difficulty, setDifficulty] = useState("All");
  const [category, setCategory] = useState("All");
  const [visibleCount, setVisibleCount] = useState(72);
  const categories = useMemo(() => ["All", ...uniqueSorted(items.map((item) => item.category))], [items]);
  const results = useMemo(() => searchCatalog(items, query, { toolSlug: toolSlug === "All" ? undefined : toolSlug, difficulty, category, limit: 600 }), [items, query, toolSlug, difficulty, category]);
  const visibleResults = results.slice(0, visibleCount);

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white/90 p-5 shadow-[0_24px_90px_-60px_rgba(15,23,42,0.55)] dark:border-slate-800 dark:bg-slate-900/90 sm:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_84%_0%,rgba(59,130,246,0.14),transparent_30%)]" />
        <div className="relative">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-blue-700 dark:text-blue-300">Global search</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-5xl">Search every command, shortcut, and workflow</h1>
          <div className="relative mt-8">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">⌕</span>
            <input value={query} onChange={(event) => { setQuery(event.target.value); setVisibleCount(72); }} autoFocus placeholder="Try: change directory, list files, cut video, screen record, snap window..." className="h-14 w-full rounded-2xl border border-slate-200 bg-white/95 pl-10 pr-4 text-base outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10 dark:border-slate-800 dark:bg-slate-950/90" />
          </div>
        </div>
      </section>

      <div className="rounded-[1.5rem] border border-slate-200 bg-white/80 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
        <div className="grid gap-3 md:grid-cols-3">
          <Select label="Tool" value={toolSlug} onChange={(value) => { setToolSlug(value); setVisibleCount(72); }} options={["All", ...tools.map((tool) => tool.slug)]} labels={Object.fromEntries(tools.map((tool) => [tool.slug, tool.name]))} />
          <Select label="Difficulty" value={difficulty} onChange={(value) => { setDifficulty(value); setVisibleCount(72); }} options={["All", "Beginner", "Intermediate", "Advanced", "Expert"]} />
          <Select label="Category" value={category} onChange={(value) => { setCategory(value); setVisibleCount(72); }} options={categories} />
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-600 dark:text-slate-400"><strong className="text-slate-950 dark:text-white">{results.length.toLocaleString()}</strong> matches across {items.length.toLocaleString()} entries</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Showing {visibleResults.length.toLocaleString()} results</p>
        </div>
        {results.length ? (
          <>
            <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
              {visibleResults.map((result) => <CommandCard key={result.item.slug} item={result.item} score={query ? result.score : undefined} reasons={query ? result.reasons : undefined} />)}
            </div>
            {visibleResults.length < results.length ? (
              <div className="flex justify-center pt-3">
                <button type="button" onClick={() => setVisibleCount((value) => value + 72)} className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-500/40 dark:hover:bg-blue-400/10 dark:hover:text-blue-200">Load more results</button>
              </div>
            ) : null}
          </>
        ) : <EmptyState />}
      </div>
    </div>
  );
}

function Select({ label, value, onChange, options, labels = {} }: { label: string; value: string; onChange: (value: string) => void; options: string[]; labels?: Record<string, string> }) {
  return (
    <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10 dark:border-slate-800 dark:bg-slate-950">
        {options.map((option) => <option key={option} value={option}>{labels[option] ?? option}</option>)}
      </select>
    </label>
  );
}
