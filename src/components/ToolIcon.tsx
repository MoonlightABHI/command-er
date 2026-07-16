const visuals: Record<string, { mark: string; className: string }> = {
  powershell: { mark: ">_", className: "bg-blue-50 text-blue-700 ring-blue-100 dark:bg-blue-400/10 dark:text-blue-200 dark:ring-blue-400/20" },
  linux: { mark: "🐧", className: "bg-amber-50 text-amber-700 ring-amber-100 dark:bg-amber-400/10 dark:text-amber-200 dark:ring-amber-400/20" },
  "windows-cmd": { mark: "C:\\", className: "bg-slate-100 text-slate-800 ring-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-700" },
  "adobe-illustrator": { mark: "Ai", className: "bg-orange-50 text-orange-700 ring-orange-100 dark:bg-orange-400/10 dark:text-orange-200 dark:ring-orange-400/20" },
  "adobe-premiere-pro": { mark: "Pr", className: "bg-indigo-50 text-indigo-700 ring-indigo-100 dark:bg-indigo-400/10 dark:text-indigo-200 dark:ring-indigo-400/20" },
  "adobe-after-effects": { mark: "Ae", className: "bg-violet-50 text-violet-700 ring-violet-100 dark:bg-violet-400/10 dark:text-violet-200 dark:ring-violet-400/20" },
  "davinci-resolve": { mark: "◉", className: "bg-sky-50 text-sky-700 ring-sky-100 dark:bg-sky-400/10 dark:text-sky-200 dark:ring-sky-400/20" },
  blender: { mark: "◎", className: "bg-orange-50 text-orange-700 ring-orange-100 dark:bg-orange-400/10 dark:text-orange-200 dark:ring-orange-400/20" },
  obs: { mark: "●", className: "bg-zinc-100 text-zinc-800 ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-100 dark:ring-zinc-700" },
  "windows-shortcuts": { mark: "⊞", className: "bg-cyan-50 text-cyan-700 ring-cyan-100 dark:bg-cyan-400/10 dark:text-cyan-200 dark:ring-cyan-400/20" },
  powertoys: { mark: "✦", className: "bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-100 dark:bg-fuchsia-400/10 dark:text-fuchsia-200 dark:ring-fuchsia-400/20" }
};

const sizes = {
  sm: "h-9 w-9 rounded-2xl text-sm",
  md: "h-12 w-12 rounded-2xl text-base",
  lg: "h-16 w-16 rounded-3xl text-xl"
};

export function ToolIcon({ slug, size = "md", label }: { slug: string; size?: keyof typeof sizes; label?: string }) {
  const visual = visuals[slug] ?? { mark: label?.slice(0, 2) ?? "ER", className: "bg-teal-50 text-teal-700 ring-teal-100 dark:bg-teal-400/10 dark:text-teal-200 dark:ring-teal-400/20" };
  return (
    <span className={`inline-grid shrink-0 place-items-center font-bold shadow-sm ring-1 ring-inset ${sizes[size]} ${visual.className}`} aria-hidden="true">
      {visual.mark}
    </span>
  );
}
