"use client";

import { useMemo, useState } from "react";
import type { CommandItem } from "@/lib/types";
import { compareByTask } from "@/lib/search";
import { ComparisonTable } from "./ComparisonTable";
import { EmptyState } from "./EmptyState";

const examples = ["change directory", "list files", "cut video", "screen record", "duplicate object", "snap window", "network diagnostics", "render export"];

export function CompareClient({ items, initialQuery = "list files" }: { items: CommandItem[]; initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery || "list files");
  const groups = useMemo(() => compareByTask(items, query), [items, query]);

  return (
    <div className="space-y-6 sm:space-y-8">
      <section className="grid gap-5 lg:grid-cols-[1fr_32rem]">
        <div className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white/90 p-5 shadow-[0_24px_90px_-60px_rgba(15,23,42,0.55)] dark:border-slate-800 dark:bg-slate-900/90 sm:p-8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_84%_6%,rgba(129,140,248,0.18),transparent_32%)]" />
          <div className="relative">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-blue-700 dark:text-blue-300">Comparison mode</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-5xl">Compare tasks across tools</h1>
            <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600 dark:text-slate-300 sm:text-lg sm:leading-8">Type a natural-language task and Command-ER groups the strongest matching commands, shortcuts, or workflow actions by tool.</p>
            <div className="relative mt-8">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">⌕</span>
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try: change directory, list files, cut video..." className="h-14 w-full rounded-2xl border border-slate-200 bg-white/95 pl-10 pr-10 text-base outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10 dark:border-slate-800 dark:bg-slate-950/90" />
              {query ? <button type="button" onClick={() => setQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-100" aria-label="Clear search">×</button> : null}
            </div>
          </div>
        </div>
        <aside className="rounded-[2rem] border border-slate-200 bg-white/90 p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold tracking-tight text-slate-950 dark:text-white">Popular comparisons</h2>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Quick pick</span>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {examples.slice(0, 6).map((example) => (
              <button key={example} type="button" onClick={() => setQuery(example)} className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition ${query.toLowerCase() === example ? "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-400/30 dark:bg-blue-400/10 dark:text-blue-200" : "border-slate-200 bg-slate-50/80 text-slate-700 hover:border-blue-200 hover:bg-blue-50/70 hover:text-blue-700 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-200 dark:hover:border-blue-500/40 dark:hover:bg-blue-400/10 dark:hover:text-blue-200"}`}>
                <span>{example}</span>
                <span>{query.toLowerCase() === example ? "✓" : "→"}</span>
              </button>
            ))}
          </div>
        </aside>
      </section>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-blue-700 dark:text-blue-300">Results</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">{groups.length.toLocaleString()} tools compared</h2>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400">Results rank by task keys, aliases, commands, tags, and usage explanations.</p>
      </div>

      {groups.length ? <ComparisonTable groups={groups} /> : <EmptyState title="No comparable task found" description="Try a broader action phrase such as list files, duplicate object, network diagnostics, or render export." />}
    </div>
  );
}
