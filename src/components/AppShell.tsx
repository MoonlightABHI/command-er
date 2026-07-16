import type { ReactNode } from "react";
import { TopNav } from "./TopNav";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#f8fbff] text-slate-950 antialiased dark:bg-slate-950 dark:text-slate-50">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-[-10rem] top-[-12rem] h-[30rem] w-[30rem] rounded-full bg-sky-200/45 blur-3xl dark:bg-sky-500/10" />
        <div className="absolute right-[-12rem] top-12 h-[34rem] w-[34rem] rounded-full bg-violet-200/40 blur-3xl dark:bg-violet-500/10" />
        <div className="absolute bottom-[-14rem] left-1/3 h-[28rem] w-[28rem] rounded-full bg-teal-200/35 blur-3xl dark:bg-teal-500/10" />
        <div className="soft-grid-bg absolute inset-x-0 top-0 h-72 opacity-40 dark:opacity-10" />
      </div>
      <TopNav />
      <main className="mx-auto w-full max-w-[94rem] px-4 pb-16 pt-5 sm:px-6 sm:pt-7 lg:px-8">{children}</main>
    </div>
  );
}
