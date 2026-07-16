"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const links = [
  { href: "/sections", label: "Sections" },
  { href: "/compare", label: "Compare" },
  { href: "/favorites", label: "Favorites" },
  { href: "/about", label: "About" }
];

const themeKey = "command-er:theme";

export function TopNav() {
  const [dark, setDark] = useState(false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();

  useEffect(() => {
    const shouldUseDark = window.localStorage.getItem(themeKey) === "dark";
    setDark(shouldUseDark);
    document.documentElement.classList.toggle("dark", shouldUseDark);
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    window.localStorage.setItem(themeKey, next ? "dark" : "light");
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = query.trim();
    router.push(value ? `/search?q=${encodeURIComponent(value)}` : "/search");
    setOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/90 backdrop-blur-2xl dark:border-slate-800/80 dark:bg-slate-950/90">
      <nav className="mx-auto flex max-w-[96rem] items-center gap-3 px-4 py-3 sm:px-6 lg:px-8" aria-label="Primary navigation">
        <Link href="/" className="group flex min-w-0 items-center gap-3 font-semibold tracking-tight" onClick={() => setOpen(false)}>
          <span className="relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-2xl bg-slate-950 text-white shadow-[0_18px_45px_-24px_rgba(15,23,42,0.75)] dark:bg-white dark:text-slate-950">
            <span className="absolute inset-px rounded-[0.9rem] border border-white/10" />
            <span className="font-mono text-sm">ER</span>
          </span>
          <span className="truncate text-base text-slate-950 dark:text-white sm:text-lg">
            Command<span className="text-blue-600 dark:text-blue-300">-ER</span>
          </span>
        </Link>

        <form onSubmit={submitSearch} className="mx-2 hidden flex-1 md:block lg:max-w-xl">
          <label className="sr-only" htmlFor="nav-search">Search Command-ER</label>
          <div className="relative">
            <input
              id="nav-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search commands, shortcuts, prompts, workflows..."
              className="w-full rounded-2xl border border-slate-200 bg-white/90 py-2.5 pl-10 pr-16 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 dark:border-slate-800 dark:bg-slate-900/90 dark:text-white"
            />
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">⌕</span>
            <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-300">Ctrl K</span>
          </div>
        </form>

        <div className="ml-auto hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="rounded-2xl px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white">
              {link.label}
            </Link>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2 lg:ml-2">
          <button type="button" onClick={toggleTheme} className="hidden rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-blue-300 hover:text-blue-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-500 sm:inline-flex" aria-label="Toggle dark mode">
            {dark ? "Light" : "Dark"}
          </button>
          <span className="hidden h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-teal-500 to-blue-600 text-sm font-semibold text-white shadow-sm sm:grid">A</span>
          <button type="button" onClick={() => setOpen((value) => !value)} className="inline-flex rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 lg:hidden" aria-expanded={open} aria-label="Toggle menu">
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </nav>

      {open ? (
        <div className="border-t border-slate-200/80 bg-white/95 px-4 py-4 shadow-xl shadow-slate-950/5 dark:border-slate-800 dark:bg-slate-950/95 lg:hidden">
          <form onSubmit={submitSearch} className="mb-4">
            <label className="sr-only" htmlFor="mobile-nav-search">Search Command-ER</label>
            <input
              id="mobile-nav-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search commands or shortcuts..."
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 dark:border-slate-800 dark:bg-slate-900"
            />
          </form>
          <div className="grid gap-2">
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="rounded-2xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-blue-950/40">
                {link.label}
              </Link>
            ))}
            <button type="button" onClick={toggleTheme} className="rounded-2xl bg-slate-50 px-4 py-3 text-left text-sm font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-blue-950/40">
              Switch to {dark ? "light" : "dark"} theme
            </button>
          </div>
        </div>
      ) : null}
    </header>
  );
}
