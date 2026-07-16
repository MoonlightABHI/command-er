import { getItemsByTool, getTools } from "@/lib/catalog";
import { SectionCard } from "@/components/SectionCard";

export default function SectionsPage() {
  const tools = getTools();
  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-white/80 p-5 shadow-premium ring-1 ring-slate-200/70 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-900/80 dark:ring-slate-800 sm:p-8">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_12%_0%,rgba(59,130,246,.16),transparent_32%),radial-gradient(circle_at_92%_10%,rgba(139,92,246,.14),transparent_32%)]" />
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-blue-700 dark:text-blue-300">Sections</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-5xl">Browse every Command-ER reference section</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600 dark:text-slate-300 sm:text-lg sm:leading-8">Each section includes search, categories, difficulty filters, tags, source references, examples, copy buttons, and local favorites in a mobile-friendly layout.</p>
      </section>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {tools.map((tool) => <SectionCard key={tool.slug} tool={tool} items={getItemsByTool(tool.slug)} />)}
      </div>
    </div>
  );
}
