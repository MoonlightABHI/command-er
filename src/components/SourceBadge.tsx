export function SourceBadge({ title, url }: { title?: string | null; url?: string | null }) {
  if (!url) return <span className="text-xs text-slate-400">Source pending</span>;
  return (
    <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200 transition hover:text-blue-700 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700 dark:hover:text-blue-200">
      Source: {title ?? "Reference"}
      <span aria-hidden="true">↗</span>
    </a>
  );
}
