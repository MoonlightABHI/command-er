export type ToolVisual = {
  label: string;
  icon: string;
  bg: string;
  text: string;
  border: string;
  ring: string;
};

const visuals: Record<string, ToolVisual> = {
  powershell: { label: "PS", icon: ">_", bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200", ring: "ring-blue-100" },
  linux: { label: "LX", icon: "🐧", bg: "bg-amber-50", text: "text-slate-800", border: "border-amber-200", ring: "ring-amber-100" },
  "windows-cmd": { label: "CMD", icon: "C:\\", bg: "bg-slate-100", text: "text-slate-900", border: "border-slate-300", ring: "ring-slate-200" },
  "adobe-illustrator": { label: "Ai", icon: "Ai", bg: "bg-orange-50", text: "text-orange-700", border: "border-orange-200", ring: "ring-orange-100" },
  "adobe-premiere-pro": { label: "Pr", icon: "Pr", bg: "bg-indigo-50", text: "text-indigo-700", border: "border-indigo-200", ring: "ring-indigo-100" },
  "adobe-after-effects": { label: "Ae", icon: "Ae", bg: "bg-violet-50", text: "text-violet-700", border: "border-violet-200", ring: "ring-violet-100" },
  "davinci-resolve": { label: "DR", icon: "◈", bg: "bg-cyan-50", text: "text-cyan-700", border: "border-cyan-200", ring: "ring-cyan-100" },
  blender: { label: "BL", icon: "B", bg: "bg-orange-50", text: "text-orange-700", border: "border-orange-200", ring: "ring-orange-100" },
  obs: { label: "OBS", icon: "●", bg: "bg-zinc-100", text: "text-zinc-900", border: "border-zinc-300", ring: "ring-zinc-200" },
  "windows-shortcuts": { label: "Win", icon: "⊞", bg: "bg-sky-50", text: "text-sky-700", border: "border-sky-200", ring: "ring-sky-100" },
  powertoys: { label: "PT", icon: "▦", bg: "bg-teal-50", text: "text-teal-700", border: "border-teal-200", ring: "ring-teal-100" }
};

export function getToolVisual(slug?: string | null): ToolVisual {
  return visuals[slug ?? ""] ?? { label: "ER", icon: "⌁", bg: "bg-slate-50", text: "text-slate-700", border: "border-slate-200", ring: "ring-slate-100" };
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}
