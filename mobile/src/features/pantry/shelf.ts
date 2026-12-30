import { INGREDIENTS, RECIPES, TOOLS, missing, plural, setPantry, type IngredientId, type PantryId, type State, type ToolId } from "@/core/index.ts";

const EVERY_DAY: IngredientId[] = ["beans", "ground", "milk", "sugar"];
const SOME: IngredientId[] = ["instant", "cocoa", "ice", "butterscotch", "cookies"];
/** Toppings: no recipe is held back by these. */
const EXTRAS: IngredientId[] = ["condensed", "cinnamon", "vanilla", "cream"];
const placed = new Set<string>([...EVERY_DAY, ...SOME, ...EXTRAS]);

/** The pantry in the order you use it. An ingredient nobody has placed yet still shows, with the ones for some drinks. */
export const SHELF: { title: string; note?: string; ids: PantryId[] }[] = [
  { title: "Every day", ids: EVERY_DAY },
  { title: "For some drinks", ids: [...SOME, ...(Object.keys(INGREDIENTS) as IngredientId[]).filter((id) => !placed.has(id))] },
  { title: "Extras", note: "Nice to have. No drink needs them.", ids: EXTRAS },
  { title: "Tools", ids: Object.keys(TOOLS) as ToolId[] },
];

export const info = (id: PantryId): [icon: string, title: string, note: string] => (id in TOOLS ? TOOLS[id as ToolId] : INGREDIENTS[id as IngredientId]);

const ready = (S: State): number => RECIPES.filter((r) => !missing(S, r).length).length;

/** What this kitchen can make, and the one thing that would open the most. */
export function canMake(S: State): { count: string; hint: string | null } {
  const now = ready(S), all = RECIPES.length;
  if (now === all) return { count: `You can make all ${all} drinks`, hint: null };
  let best: PantryId | null = null, more = 0;
  for (const id of SHELF.flatMap((g) => g.ids)) {
    if (S.inv[id]) continue;
    const n = ready(setPantry(S, id, true)) - now;
    if (n > more) { best = id; more = n; }
  }
  const name = best && info(best)[1].toLowerCase();
  return { count: `You can make ${now} of ${plural(all, "drink", "drinks")}`, hint: best && `Add ${best in TOOLS ? "a " : ""}${name} for ${more} more.` };
}
