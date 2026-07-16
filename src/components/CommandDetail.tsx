import Link from "next/link";
import type { ReactNode } from "react";
import type { CommandItem } from "@/lib/types";
import { CategoryBadge } from "./CategoryBadge";
import { CopyButton } from "./CopyButton";
import { DifficultyBadge } from "./DifficultyBadge";
import { FavoriteButton } from "./FavoriteButton";
import { SourceBadge } from "./SourceBadge";
import { CommandCard } from "./CommandCard";
import { ToolIcon } from "./ToolIcon";

export function CommandDetail({ item, relatedItems }: { item: CommandItem; relatedItems: CommandItem[] }) {
  const primary = item.command ?? item.shortcut ?? item.name;
  return (
    <div className="space-y-8">
      <Link href={`/sections/${item.toolSlug}`} className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-sm font-semibold text-blue-700 ring-1 ring-slate-200 transition hover:bg-blue-50 hover:text-blue-900 dark:bg-slate-900/80 dark:text-blue-300 dark:ring-slate-800 dark:hover:bg-blue-500/10 dark:hover:text-blue-100">← Back to {item.tool}</Link>
      <section className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white/90 p-5 shadow-premium dark:border-slate-800 dark:bg-slate-900/90 sm:p-8">
        <div className="pointer-events-none absolute inset-0 card-grid-bg opacity-45 dark:opacity-10" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <ToolIcon slug={item.toolSlug} size="sm" />
              <DifficultyBadge difficulty={item.difficulty} />
              <CategoryBadge category={item.category} />
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">{item.kind}</span>
              {item.verificationStatus ? <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-200">{item.verificationStatus}</span> : null}
            </div>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-5xl">{item.name}</h1>
            <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300 sm:text-lg sm:leading-8">{item.oneLine}</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <CopyButton text={primary} />
            <FavoriteButton slug={item.slug} />
          </div>
        </div>
        <div className="relative mt-8 rounded-[1.5rem] border border-slate-200 bg-slate-50/90 p-5 dark:border-slate-800 dark:bg-slate-950/60">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600 dark:text-blue-300">{item.command ? "Command" : "Shortcut / action"}</p>
          <code className="mt-3 block overflow-x-auto font-mono text-base text-slate-950 dark:text-blue-100 sm:text-lg">{primary}</code>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <section className="space-y-6">
          <Panel title="Explanation"><p className="leading-7 text-slate-600 dark:text-slate-300">{item.detailedExplanation}</p></Panel>
          {item.syntax ? <Panel title="Syntax"><code className="mt-4 block overflow-x-auto rounded-2xl bg-slate-50 p-4 font-mono text-sm text-slate-950 ring-1 ring-slate-200 dark:bg-slate-950 dark:text-blue-100 dark:ring-slate-800">{item.syntax}</code></Panel> : null}
          {(item.parameters ?? []).length ? (
            <Panel title="Parameters and options">
              <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
                {(item.parameters ?? []).map((param) => (
                  <div key={param.name} className="grid gap-2 py-3 sm:grid-cols-[10rem_1fr]">
                    <code className="font-mono text-sm text-blue-700 dark:text-blue-300">{param.name}</code>
                    <p className="text-sm text-slate-600 dark:text-slate-400">{param.description}</p>
                  </div>
                ))}
              </div>
            </Panel>
          ) : null}
          {(item.examples ?? []).length ? (
            <Panel title="Examples">
              <div className="mt-4 space-y-3">
                {(item.examples ?? []).map((example) => (
                  <code key={example} className="block overflow-x-auto rounded-2xl bg-slate-50 p-4 font-mono text-sm text-slate-950 ring-1 ring-slate-200 dark:bg-slate-950 dark:text-blue-100 dark:ring-slate-800">{example}</code>
                ))}
              </div>
            </Panel>
          ) : null}
        </section>
        <aside className="space-y-4">
          <div className="rounded-[1.6rem] border border-slate-200 bg-white/90 p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
            <h2 className="font-semibold">Metadata</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <Meta label="Tool" value={item.tool} />
              <Meta label="Platform" value={item.platform ?? "Cross-platform or context-dependent"} />
              <Meta label="Category" value={`${item.category} / ${item.subcategory}`} />
              <Meta label="Use case" value={item.commonUseCase ?? "General reference"} />
              <Meta label="Last reviewed" value={item.lastReviewed ?? "Not recorded"} />
              <Meta label="Source type" value={item.sourceType ?? "Reference"} />
              {item.versionNote ? <Meta label="Version note" value={item.versionNote} /> : null}
            </dl>
          </div>
          <div className="rounded-[1.6rem] border border-slate-200 bg-white/90 p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
            <h2 className="font-semibold">Tags</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {(item.tags ?? []).map((tag) => <span key={tag} className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">#{tag}</span>)}
            </div>
          </div>
          <div className="rounded-[1.6rem] border border-slate-200 bg-white/90 p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
            <h2 className="font-semibold">Reference</h2>
            <div className="mt-3"><SourceBadge title={item.sourceTitle} url={item.sourceUrl} /></div>
          </div>
        </aside>
      </div>

      {relatedItems.length ? (
        <section>
          <h2 className="mb-4 text-2xl font-semibold tracking-tight">Related commands and shortcuts</h2>
          <div className="grid gap-4 lg:grid-cols-2">
            {relatedItems.map((related) => <CommandCard key={related.slug} item={related} />)}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <div className="rounded-[1.6rem] border border-slate-200 bg-white/90 p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90 sm:p-6"><h2 className="text-xl font-semibold tracking-tight">{title}</h2>{children}</div>;
}

function Meta({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-slate-500">{label}</dt><dd className="font-medium text-slate-900 dark:text-slate-100">{value}</dd></div>;
}
