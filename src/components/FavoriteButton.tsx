"use client";

import { useEffect, useState } from "react";

const storageKey = "command-er:favorites:v3";
const legacyStorageKeys = ["command-er:favorites:v1"];
const favoriteChangeEvent = "command-er:favorites-changed";

function readFavorites(): string[] {
  try {
    const stored = window.localStorage.getItem(storageKey) ?? legacyStorageKeys.map((key) => window.localStorage.getItem(key)).find(Boolean) ?? "[]";
    return JSON.parse(stored) as string[];
  } catch {
    return [];
  }
}

function writeFavorites(values: string[]) {
  window.localStorage.setItem(storageKey, JSON.stringify(values));
  window.dispatchEvent(new CustomEvent(favoriteChangeEvent));
}

export function FavoriteButton({ slug, compact = false }: { slug: string; compact?: boolean }) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    setActive(readFavorites().includes(slug));
  }, [slug]);

  function toggle() {
    const current = new Set(readFavorites());
    if (current.has(slug)) current.delete(slug);
    else current.add(slug);
    writeFavorites(Array.from(current));
    setActive(current.has(slug));
  }

  if (compact) {
    return (
      <button type="button" onClick={toggle} className={`grid h-9 w-9 shrink-0 place-items-center rounded-2xl border text-sm shadow-sm transition ${active ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-400/50 dark:bg-amber-400/10 dark:text-amber-200" : "border-slate-200 bg-white text-slate-400 hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-500 dark:hover:border-amber-400 dark:hover:bg-amber-400/10 dark:hover:text-amber-200"}`} aria-pressed={active} aria-label={active ? "Remove from favorites" : "Add to favorites"}>
        {active ? "★" : "☆"}
      </button>
    );
  }

  return (
    <button type="button" onClick={toggle} className={`inline-flex items-center justify-center rounded-full border px-3 py-1.5 text-xs font-bold shadow-sm transition ${active ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-400/50 dark:bg-amber-400/10 dark:text-amber-200" : "border-slate-200 bg-white text-slate-700 hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-amber-400 dark:hover:bg-amber-400/10 dark:hover:text-amber-200"}`} aria-pressed={active}>
      {active ? "Saved" : "Save"}
    </button>
  );
}

export { favoriteChangeEvent, storageKey as favoritesStorageKey };
