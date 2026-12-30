import { Redirect, useLocalSearchParams } from "expo-router";

import { RECIPES } from "@/core/index.ts";
import { CookScreen } from "@/features/cook/CookScreen";

export default function Cook() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipe = RECIPES.find((r) => r.id === id);
  if (!recipe) return <Redirect href="/" />;
  // A key, so a timer that jumps to another drink starts this screen afresh.
  return <CookScreen key={recipe.id} id={recipe.id} />;
}
