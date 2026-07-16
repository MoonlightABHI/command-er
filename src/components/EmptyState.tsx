export function EmptyState({ title = "No results", description = "Try a broader search, clear filters, or choose another section." }: { title?: string; description?: string }) {
  return (
    <div className="rounded-[1.75rem] border border-dashed border-slate-300 bg-white/80 p-8 text-center shadow-soft dark:border-slate-700 dark:bg-slate-950/60 sm:p-10">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-200">⌕</div>
      <h3 className="mt-4 text-lg font-semibold text-slate-950 dark:text-white">{title}</h3>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-400">{description}</p>
    </div>
  );
}
