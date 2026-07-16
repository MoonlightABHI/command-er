import { notFound } from "next/navigation";
import { CommandDetail } from "@/components/CommandDetail";
import { getItem, getRelatedItems } from "@/lib/catalog";

export default async function ItemPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = getItem(slug);
  if (!item) return notFound();
  return <CommandDetail item={item} relatedItems={getRelatedItems(item)} />;
}
