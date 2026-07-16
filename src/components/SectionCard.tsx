import Link from "next/link";
import type { CommandItem, Tool } from "@/lib/types";
import { getToolVisual, formatNumber } from "@/lib/toolVisuals";

export function SectionCard({ tool, items }: { tool: Tool; items: CommandItem[] }) {
  const categories = new Set(items.map((item) => item.category)).size;
  const shortcuts = items.filter((item) => item.shortcut).length;
  const visual = getToolVisual(tool.slug);
  return (
    <Link href={`/sections/${tool.slug}`} className={`group flex h-full flex-col rounded-[1.55rem] border ${visual.border} bg-white/90 p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-[0_32px_90px_-56px_rgba(15,23,42,0.9)] dark:border-slate-800 dark:bg-slate-900/90 sm:p-5`}>
      <div className="flex items-center gap-4">
        <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${visual.bg} ${visual.text} ring-1 ${visual.ring} text-sm font-black shadow-sm dark:bg-slate-950 dark:text-white dark:ring-slate-800`}>
          {visual.icon}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold tracking-tight text-slate-950 dark:text-white sm:text-lg">{tool.name}</h3>
          <p className="mt-1 text-xs font-medium text-slate-500">{formatNumber(items.length)} entries</p>
        </div>
        <span className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-600">›</span>
      </div>
      <p className="mt-4 flex-1 text-sm leading-6 text-slate-600 dark:text-slate-400">{tool.description}</p>
      <div className="mt-5 grid grid-cols-3 gap-2 text-center text-xs text-slate-500">
        <span className="rounded-2xl bg-slate-50 p-2.5 ring-1 ring-slate-100 dark:bg-slate-950/60 dark:ring-slate-800"><strong className="block text-base text-slate-950 dark:text-white">{categories}</strong>Categories</span>
        <span className="rounded-2xl bg-slate-50 p-2.5 ring-1 ring-slate-100 dark:bg-slate-950/60 dark:ring-slate-800"><strong className="block text-base text-slate-950 dark:text-white">{shortcuts}</strong>Shortcuts</span>
        <span className="rounded-2xl bg-slate-50 p-2.5 ring-1 ring-slate-100 dark:bg-slate-950/60 dark:ring-slate-800"><strong className="block truncate text-base text-slate-950 dark:text-white">{tool.kind}</strong>Type</span>
      </div>
    </Link>
  );
}
