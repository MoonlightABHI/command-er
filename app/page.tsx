import type { ReactNode } from "react";
import Link from "next/link";
import { comparisonExamples, getAllItems, getCoverage, getItemsByTool, getRecentItems, getStats, getTools, popularSearches } from "@/lib/catalog";
import { SearchBar } from "@/components/SearchBar";
import { SectionCard } from "@/components/SectionCard";

export default function HomePage() {
  const tools = getTools();
  const items = getAllItems();
  const stats = getStats();
  const recent = getRecentItems(6);
  const coverage = getCoverage();
  const averageCoverage = Math.round(coverage.reduce((sum, entry) => sum + entry.coveragePercent, 0) / Math.max(coverage.length, 1));

  return (
    <div className="space-y-8 sm:space-y-10">
      <section className="relative overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white/90 px-5 py-10 shadow-[0_26px_90px_-55px_rgba(37,99,235,0.75)] backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-900/90 sm:rounded-[2.5rem] sm:px-8 sm:py-14 lg:px-14 lg:py-16">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-1/2 top-[-8rem] h-64 w-64 -translate-x-1/2 rounded-full bg-blue-200/45 blur-3xl dark:bg-blue-500/10" />
          <div className="absolute right-[-4rem] top-10 h-52 w-52 rounded-full bg-violet-200/50 blur-3xl dark:bg-violet-500/10" />
          <div className="absolute bottom-[-7rem] left-10 h-48 w-48 rounded-full bg-teal-200/50 blur-3xl dark:bg-teal-500/10" />
        </div>
        <div className="relative mx-auto max-w-4xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-3 py-1 text-xs font-bold uppercase tracking-[0.24em] text-blue-700 shadow-sm dark:border-blue-400/20 dark:bg-slate-950/50 dark:text-blue-200">
            <span className="h-2 w-2 rounded-full bg-teal-400" />
            Command-ER v3
          </p>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-6xl lg:text-7xl">
            Searchable commands, shortcuts, and workflows.
          </h1>
          <p className="mx-auto mt-5 max-w-3xl text-base leading-7 text-slate-600 dark:text-slate-300 sm:text-lg sm:leading-8">
            A bright, mobile-ready reference interface for shells, Windows, PowerToys, Adobe creative tools, DaVinci Resolve, Blender, OBS Studio, and advanced administration workflows.
          </p>
          <div className="mx-auto mt-8 max-w-3xl"><SearchBar placeholder="Search commands, shortcuts, prompts, workflows..." /></div>
          <div className="mt-5 flex flex-wrap justify-center gap-2 text-sm">
            {popularSearches.slice(0, 8).map((query) => (
              <Link key={query} href={`/search?q=${encodeURIComponent(query)}`} className="rounded-full border border-slate-200 bg-white/80 px-3 py-1.5 text-slate-600 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-blue-500/40 dark:hover:bg-blue-500/10 dark:hover:text-blue-200">
                {query}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon=">_" label="Total tools" value={stats.totalTools.toLocaleString()} helper="Platforms & apps" tone="blue" />
        <StatCard icon="⌘" label="Total entries" value={stats.totalItems.toLocaleString()} helper="Commands & workflows" tone="violet" />
        <StatCard icon="⌨" label="Shortcuts" value={stats.shortcutCount.toLocaleString()} helper="Keyboard actions" tone="teal" />
        <StatCard icon="▦" label="Categories" value={stats.categoryCount.toLocaleString()} helper={`${averageCoverage}% avg coverage`} tone="amber" />
      </section>

      <section>
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600 dark:text-blue-300">Browse sections</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-3xl">All reference areas</h2>
          </div>
          <Link href="/sections" className="inline-flex items-center gap-2 self-start rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-500/40 dark:hover:bg-blue-500/10 dark:hover:text-blue-200 sm:self-auto">View all sections →</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {tools.map((tool) => <SectionCard key={tool.slug} tool={tool} items={getItemsByTool(tool.slug)} />)}
        </div>
      </section>

      <section className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-5 shadow-sm backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-900/90 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600 dark:text-blue-300">Coverage ledger</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-3xl">Large verified database with honest coverage status.</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-400">Command-ER does not fake exhaustiveness. Every section tracks current count, target count, primary source, known gaps, and last-reviewed status.</p>
          </div>
          <Link href="/about" className="inline-flex rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 dark:bg-white dark:text-slate-950 dark:hover:bg-blue-100">View policy</Link>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {coverage.slice(0, 8).map((entry) => (
            <Link key={entry.toolSlug} href={`/sections/${entry.toolSlug}`} className="rounded-3xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-blue-200 hover:bg-blue-50/70 dark:border-slate-800 dark:bg-slate-950/50 dark:hover:border-blue-500/40 dark:hover:bg-blue-500/10">
              <div className="flex items-center justify-between gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500"><span className="truncate">{entry.tool}</span><span>{Math.min(100, entry.coveragePercent)}%</span></div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-teal-400" style={{ width: `${Math.min(100, entry.coveragePercent)}%` }} /></div>
              <p className="mt-3 text-sm font-semibold text-slate-950 dark:text-white">{entry.currentCount.toLocaleString()} entries</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Panel title="Recently verified" actionHref="/search" actionLabel="View all">
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {recent.map((item) => (
              <Link key={item.slug} href={`/items/${item.slug}`} className="flex items-center gap-3 py-3 transition hover:text-blue-700 dark:hover:text-blue-200">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-blue-50 text-sm font-black text-blue-700 ring-1 ring-blue-100 dark:bg-blue-500/10 dark:text-blue-200 dark:ring-blue-500/20">{item.tool.slice(0, 2)}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-slate-950 dark:text-white">{item.name}</span>
                  <span className="block truncate text-xs text-slate-500">{item.command ?? item.shortcut ?? item.category}</span>
                </span>
                <span className="hidden rounded-full bg-slate-50 px-2 py-1 text-xs text-slate-500 ring-1 ring-slate-200 dark:bg-slate-950 dark:ring-slate-800 sm:block">{item.tool}</span>
              </Link>
            ))}
          </div>
        </Panel>
        <Panel title="Quick comparisons" actionHref="/compare" actionLabel="Compare all">
          <div className="grid gap-3 sm:grid-cols-2">
            {comparisonExamples.map((example) => (
              <Link key={example} href={`/compare?q=${encodeURIComponent(example.toLowerCase())}`} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-violet-200 hover:bg-violet-50 dark:border-slate-800 dark:bg-slate-950/50 dark:hover:border-violet-500/40 dark:hover:bg-violet-500/10">
                <span className="text-sm font-semibold text-slate-950 dark:text-white">{example}</span>
                <span className="mt-1 block text-xs text-slate-500">Compare across matching tools →</span>
              </Link>
            ))}
          </div>
        </Panel>
      </section>
    </div>
  );
}

function StatCard({ icon, label, value, helper, tone }: { icon: string; label: string; value: string; helper: string; tone: "blue" | "violet" | "teal" | "amber" }) {
  const tones = {
    blue: "bg-blue-50 text-blue-700 ring-blue-100 dark:bg-blue-500/10 dark:text-blue-200 dark:ring-blue-500/20",
    violet: "bg-violet-50 text-violet-700 ring-violet-100 dark:bg-violet-500/10 dark:text-violet-200 dark:ring-violet-500/20",
    teal: "bg-teal-50 text-teal-700 ring-teal-100 dark:bg-teal-500/10 dark:text-teal-200 dark:ring-teal-500/20",
    amber: "bg-amber-50 text-amber-700 ring-amber-100 dark:bg-amber-500/10 dark:text-amber-200 dark:ring-amber-500/20"
  };
  return (
    <div className="rounded-[1.7rem] border border-slate-200/80 bg-white/90 p-5 shadow-sm backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-900/90">
      <div className="flex items-center gap-4">
        <span className={`grid h-12 w-12 place-items-center rounded-2xl text-lg font-black ring-1 ${tones[tone]}`}>{icon}</span>
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
          <strong className="mt-1 block text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">{value}</strong>
          <p className="text-xs text-slate-500 dark:text-slate-400">{helper}</p>
        </div>
      </div>
    </div>
  );
}

function Panel({ title, actionHref, actionLabel, children }: { title: string; actionHref: string; actionLabel: string; children: ReactNode }) {
  return (
    <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-5 shadow-sm backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-900/90 sm:p-6">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-slate-950 dark:text-white">{title}</h2>
        <Link href={actionHref} className="text-sm font-semibold text-blue-700 dark:text-blue-300">{actionLabel} →</Link>
      </div>
      {children}
    </div>
  );
}
