import { notFound } from "next/navigation";
import { getCoverageByTool, getItemsByTool, getTool, getTools } from "@/lib/catalog";
import { SectionExplorer } from "@/components/SectionExplorer";

export function generateStaticParams() {
  return getTools().map((tool) => ({ slug: tool.slug }));
}

export default async function SectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();
  const items = getItemsByTool(slug);
  const coverage = getCoverageByTool(slug);
  return <SectionExplorer tool={tool} items={items} coverage={coverage} />;
}
