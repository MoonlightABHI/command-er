import type { Difficulty } from "@/lib/types";

const styles: Record<Difficulty, string> = {
  Beginner: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-200",
  Intermediate: "bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-200",
  Advanced: "bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-500/10 dark:text-violet-200",
  Expert: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-200"
};

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${styles[difficulty]}`}>{difficulty}</span>;
}
