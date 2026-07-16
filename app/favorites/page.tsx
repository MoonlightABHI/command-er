import { getAllItems } from "@/lib/catalog";
import { FavoritesClient } from "@/components/FavoritesClient";

export default function FavoritesPage() {
  return <FavoritesClient items={getAllItems()} />;
}
