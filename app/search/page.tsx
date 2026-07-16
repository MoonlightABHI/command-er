import { getAllItems, getTools } from "@/lib/catalog";
import { SearchResultsClient } from "@/components/SearchResultsClient";

export default async function SearchPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q : "";
  const section = typeof params.section === "string" ? params.section : "";
  return <SearchResultsClient items={getAllItems()} tools={getTools()} initialQuery={query} initialSection={section} />;
}
