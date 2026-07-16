"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export function SearchBar({ defaultValue = "", placeholder = "Search commands, shortcuts, tools, tasks...", sectionSlug }: { defaultValue?: string; placeholder?: string; sectionSlug?: string }) {
  const [value, setValue] = useState(defaultValue);
  const router = useRouter();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (value.trim()) params.set("q", value.trim());
    if (sectionSlug) params.set("section", sectionSlug);
    router.push(`/search?${params.toString()}`);
  }

  return (
    <form onSubmit={onSubmit} className="relative w-full">
      <label className="sr-only" htmlFor="global-search">Search Command-ER</label>
      <input
        id="global-search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-[1.75rem] border border-slate-200 bg-white/95 px-5 py-4 pl-12 pr-28 text-base text-slate-950 shadow-[0_24px_70px_-46px_rgba(15,23,42,0.55)] outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 dark:border-slate-800 dark:bg-slate-900/95 dark:text-white dark:placeholder:text-slate-500 sm:py-5"
      />
      <span className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-lg text-slate-400">⌕</span>
      <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-2xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-600 dark:bg-white dark:text-slate-950 dark:hover:bg-blue-100 sm:px-5">
        Search
      </button>
    </form>
  );
}
