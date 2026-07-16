import Link from "next/link";
import type { CommandItem } from "@/lib/types";
import { CategoryBadge } from "./CategoryBadge";
import { CopyButton } from "./CopyButton";
import { DifficultyBadge } from "./DifficultyBadge";
import { FavoriteButton } from "./FavoriteButton";
import { SourceBadge } from "./SourceBadge";

export function CommandCard({ item, score, reasons }: { item: CommandItem; score?: number; reasons?: string[] }) {
  const primary = item.command ?? item.shortcut ?? item.name;
  const shortPrimary = primary.length > 78 ? `${primary.slice(0, 78)}...` : primary;

  return (
    <article className="group flex h-full flex-col rounded-[1.5rem] border border-slate-200 bg-white/90 p-4 shadow-sm ring-1 ring-white/70 transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_28px_80px_-54px_rgba(37,99,235,0.5)] dark:border-slate-800 dark:bg-slate-900/90 dark:ring-slate-800/80 dark:hover:border-blue-500/40 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <DifficultyBadge difficulty={item.difficulty} />
            <span className="rounded-full bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-500 ring-1 ring-inset ring-slate-200 dark:bg-slate-950 dark:text-slate-400 dark:ring-slate-800">{item.tool}</span>
            {score !== undefined ? <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 ring-1 ring-blue-100 dark:bg-blue-400/10 dark:text-blue-200 dark:ring-blue-400/20">score {score}</span> : null}
          </div>
          <Link href={`/items/${item.slug}`} className="mt-3 block text-lg font-semibold tracking-tight text-slate-950 transition hover:text-blue-700 dark:text-white dark:hover:text-blue-200">
            {item.name}
          </Link>
        </div>
        <FavoriteButton slug={item.slug} compact />
      </div>

      <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600 dark:text-slate-400">{item.oneLine}</p>

      <div className="mt-4 rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200 dark:bg-slate-950/70 dark:ring-slate-800">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">{item.command ? "Command" : item.shortcut ? "Shortcut" : "Action"}</span>
          <CopyButton text={primary} label="Copy" />
        </div>
        <code className="block overflow-x-auto whitespace-nowrap font-mono text-xs text-slate-800 dark:text-slate-100">{shortPrimary}</code>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <CategoryBadge category={item.category} />
        {(item.tags ?? []).slice(0, 3).map((tag) => <span key={tag} className="rounded-full bg-slate-50 px-2.5 py-1 text-xs text-slate-500 ring-1 ring-inset ring-slate-200 dark:bg-slate-950 dark:text-slate-300 dark:ring-slate-800">#{tag}</span>)}
      </div>

      <details className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-slate-700 marker:hidden dark:text-slate-200">
          <span>Show details</span>
          <span className="text-slate-400 transition group-open:rotate-90">›</span>
        </summary>
        <div className="mt-4 space-y-4 text-sm leading-6 text-slate-600 dark:text-slate-400">
          <p>{item.detailedExplanation}</p>
          {item.syntax ? (
            <div>
              <p className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-500">Syntax</p>
              <code className="block overflow-x-auto rounded-xl bg-white p-3 font-mono text-xs text-slate-900 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-100 dark:ring-slate-800">{item.syntax}</code>
            </div>
          ) : null}
          {(item.examples ?? []).length ? (
            <div>
              <p className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-500">Example</p>
              <code className="block overflow-x-auto rounded-xl bg-emerald-50 p-3 font-mono text-xs text-emerald-900 ring-1 ring-emerald-100 dark:bg-emerald-400/10 dark:text-emerald-100 dark:ring-emerald-400/20">{(item.examples ?? [])[0]}</code>
            </div>
          ) : null}
          {(item.related ?? []).length ? <p><span className="font-semibold text-slate-800 dark:text-slate-100">Related:</span> {(item.related ?? []).slice(0, 5).join(", ")}</p> : null}
          {reasons?.length ? <p><span className="font-semibold text-slate-800 dark:text-slate-100">Why it matched:</span> {reasons.join(", ")}</p> : null}
        </div>
      </details>

      <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
        <SourceBadge title={item.sourceTitle} url={item.sourceUrl} />
        {item.lastReviewed ? <span className="text-xs text-slate-400">Verified {item.lastReviewed}</span> : null}
      </div>
    </article>
  );
}
