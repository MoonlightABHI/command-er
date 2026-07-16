"use client";

import { useEffect, useMemo, useState } from "react";
import type { CommandItem } from "@/lib/types";
import { CommandCard } from "./CommandCard";
import { EmptyState } from "./EmptyState";

const storageKey = "command-er:favorites:v3";
const legacyStorageKeys = ["command-er:favorites:v1"];
const changeEvent = "command-er:favorites-changed";

function readFavorites(): string[] {
  try {
    const next = window.localStorage.getItem(storageKey);
    if (next) return JSON.parse(next) as string[];
    const legacy = legacyStorageKeys.map((key) => window.localStorage.getItem(key)).find(Boolean);
    if (legacy) {
      window.localStorage.setItem(storageKey, legacy);
      return JSON.parse(legacy) as string[];
    }
    return [];
  } catch {
    return [];
  }
}

export function FavoritesClient({ items }: { items: CommandItem[] }) {
  const [favoriteSlugs, setFavoriteSlugs] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setFavoriteSlugs(readFavorites());
    sync();
    window.addEventListener(changeEvent, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(changeEvent, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const favorites = useMemo(() => items.filter((item) => favoriteSlugs.includes(item.slug)), [items, favoriteSlugs]);

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-premium dark:border-slate-800 dark:bg-slate-900/90 sm:p-8">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-blue-600 dark:text-blue-300">Favorites</p>
        <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-950 dark:text-white sm:text-5xl">Your saved commands and shortcuts</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600 dark:text-slate-300 sm:text-lg sm:leading-8">Favorites are stored locally in the browser, so no login or server round-trip is required.</p>
      </section>
      {favorites.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {favorites.map((item) => <CommandCard key={item.slug} item={item} />)}
        </div>
      ) : (
        <EmptyState title="No favorites yet" description="Open any section, click Save on useful entries, and they will appear here instantly." />
      )}
    </div>
  );
}
