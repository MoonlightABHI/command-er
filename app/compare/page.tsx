import { getAllItems } from "@/lib/catalog";
import { CompareClient } from "@/components/CompareClient";

export default async function ComparePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q : "list files";
  return <CompareClient items={getAllItems()} initialQuery={query} />;
}
