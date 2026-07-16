export function LoadingState({ label = "Loading reference data" }: { label?: string }) {
  return (
    <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-950">
      <div className="h-4 w-40 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
      <div className="h-12 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
      <p className="text-sm text-slate-500 dark:text-slate-400">{label}...</p>
    </div>
  );
}
