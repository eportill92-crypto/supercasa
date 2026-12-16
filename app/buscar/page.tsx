export const dynamic = "force-dynamic";

import { getMonday } from "@/lib/date-utils";
import { getWeekIngredientNames } from "@/lib/actions/meal-plan";
import SearchPage from "@/components/SearchPage";

export default async function BuscarPage() {
  const weekChips = await getWeekIngredientNames(getMonday(new Date()));
  return <SearchPage weekChips={weekChips} />;
}
