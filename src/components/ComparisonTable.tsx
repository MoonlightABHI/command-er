import Link from "next/link";
import type { SearchResult } from "@/lib/types";
import { CopyButton } from "./CopyButton";
import { DifficultyBadge } from "./DifficultyBadge";

export function ComparisonTable({ groups }: { groups: Array<{ toolSlug: string; tool: string; entries: SearchResult[]; topScore: number }> }) {
  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white/90 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
      <div className="block divide-y divide-slate-200 dark:divide-slate-800 lg:hidden">
        {groups.map((group) => {
          const top = group.entries[0]?.item;
          if (!top) return null;
          const primary = top.command ?? top.shortcut ?? top.name;
          return (
            <article key={group.toolSlug} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-950 dark:text-white">{group.tool}</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Top score {group.topScore}</p>
                </div>
                <DifficultyBadge difficulty={top.difficulty} />
              </div>
              <Link href={`/items/${top.slug}`} className="mt-4 block rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200 dark:bg-slate-950/60 dark:ring-slate-800">
                <span className="block text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Best match</span>
                <code className="mt-2 block overflow-x-auto whitespace-nowrap font-mono text-sm text-slate-900 dark:text-slate-100">{primary}</code>
              </Link>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">{top.oneLine}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <CopyButton text={primary} />
                {group.entries.slice(1, 3).map(({ item }) => <span key={item.slug} className="rounded-full bg-slate-50 px-2.5 py-1 text-xs text-slate-500 ring-1 ring-slate-200 dark:bg-slate-950 dark:text-slate-400 dark:ring-slate-800">Also {item.name}</span>)}
              </div>
            </article>
          );
        })}
      </div>

      <div className="hidden overflow-x-auto lg:block">
        <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
          <thead className="bg-slate-50/90 text-left text-xs font-bold uppercase tracking-wide text-slate-500 dark:bg-slate-950/80 dark:text-slate-400">
            <tr>
              <th className="px-5 py-4">Tool</th>
              <th className="px-5 py-4">Best command / shortcut</th>
              <th className="px-5 py-4">Use it for</th>
              <th className="px-5 py-4">Difficulty</th>
              <th className="px-5 py-4">Copy</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {groups.map((group) => {
              const top = group.entries[0]?.item;
              if (!top) return null;
              const primary = top.command ?? top.shortcut ?? top.name;
              return (
                <tr key={group.toolSlug} className="align-top transition hover:bg-blue-50/45 dark:hover:bg-blue-400/5">
                  <td className="px-5 py-5">
                    <p className="font-semibold text-slate-950 dark:text-white">{group.tool}</p>
                    <p className="mt-1 text-xs text-slate-500">{top.platform ?? top.section}</p>
                  </td>
                  <td className="px-5 py-5">
                    <Link href={`/items/${top.slug}`} className="inline-block rounded-xl bg-violet-50 px-3 py-2 font-mono text-xs text-violet-700 ring-1 ring-violet-100 transition hover:bg-violet-100 dark:bg-violet-400/10 dark:text-violet-200 dark:ring-violet-400/20">{primary}</Link>
                    <div className="mt-3 space-y-2">
                      {group.entries.slice(1).map(({ item }) => <div key={item.slug} className="text-xs text-slate-500">Also: {item.name} <span className="font-mono">{item.command ?? item.shortcut}</span></div>)}
                    </div>
                  </td>
                  <td className="max-w-xl px-5 py-5 text-slate-600 dark:text-slate-300">{top.oneLine}</td>
                  <td className="px-5 py-5"><DifficultyBadge difficulty={top.difficulty} /></td>
                  <td className="px-5 py-5"><CopyButton text={primary} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
