// The maths: what is missing, and how much of everything.
import { STRENGTH, SWEET } from "./recipes.ts";
import type { Plan, Recipe, State } from "./types.ts";

export const grinderOk = (S: State): boolean => S.grinderType !== "none" && S.grinder === "ok";
/** Which coffee the recipe will use, or null when there is none. */
export function coffeeSource(S: State): "beans" | "ground" | null{
  const beansOk = S.inv.beans && grinderOk(S);
  if (S.source === "beans" && beansOk) return "beans";
  if (S.source === "ground" && S.inv.ground) return "ground";
  if (beansOk) return "beans";
  if (S.inv.ground) return "ground";
  return null;
}
/** What the kitchen lacks for this drink, ready to join into a sentence. Empty: ready to make. */
export function missing(S: State, r: Recipe): string[]{
  const m: string[] = [];
  if (r.coffee > 0 && !coffeeSource(S)){
    if (S.inv.beans && !grinderOk(S)) m.push(S.grinderType === "none" ? "a grinder (or ground coffee)" : "a working grinder (or ground coffee)");
    else m.push("coffee (beans or ground)");
  }
  if (r.instant && !S.inv.instant) m.push("instant coffee");
  if (r.instant && !S.inv.sugar) m.push("sugar (needed for whipping)");
  if (r.milk > 0 && !S.inv.milk) m.push("milk");
  if (r.cocoa && !S.inv.cocoa) m.push("cocoa or chocolate");
  if (r.ice && !S.inv.ice) m.push("ice");
  if (r.frappe && !S.inv.blender) m.push("a blender");
  if (r.frappe === "butterscotch" && !S.inv.butterscotch) m.push("butterscotch or caramel sauce");
  if (r.frappe === "cookies" && !S.inv.cookies) m.push("chocolate sandwich cookies");
  return m;
}
/** Every amount for this drink, for S.people people, this pot and this pitcher. */
export function plan(S: State, r: Recipe): Plan{
  const n = S.people, f = r.fixed ? 1 : STRENGTH[S.strength]; // Espresso and Italian Moka: the basket dose is fixed, so strength can't change it
  const p = { n } as Plan;
  p.coffeePer = Math.round(r.coffee * f);
  // Strength moves within the drink's café ratio, so a Strong Americano or a Mild Cappuccino is still that drink.
  // ratio = [min, max] of milk (or water) per part coffee. Americano keeps its cup size: more coffee, less water.
  if (r.ratio){
    const cupOrMilk = r.water ? r.water + r.coffee : r.milk, k = r.water ? 1 : 0;
    const lo = Math.ceil(cupOrMilk / (r.ratio[1] + k)), hi = Math.floor(cupOrMilk / (r.ratio[0] + k));
    p.coffeePer = Math.min(Math.max(p.coffeePer, lo), hi);
  }
  p.waterPer = r.water ? Math.round(r.water + r.coffee - p.coffeePer) : 0;
  p.coffeeTotal = p.coffeePer * n;
  p.yieldPerBrew = Math.round(S.mokaWater * S.yieldPct / 100);
  p.brews = p.coffeeTotal > 0 ? Math.ceil(p.coffeeTotal / p.yieldPerBrew) : 0;
  p.grams = p.brews * S.mokaCoffee;
  p.tbsp = Math.round(p.grams / 5.5);
  p.grindBatches = Math.max(1, Math.ceil(p.grams / 30)); // blade grinder: 30 g at most per go
  p.leftover = p.brews * p.yieldPerBrew - p.coffeeTotal;
  p.warmWater = r.coffee && r.milkMode !== "cold" ? 100 * n : 0; // to warm the cups
  p.milkPer = r.milk; p.milkTotal = r.milk * n;
  const mark = (x: number) => Math.round(x / 10) * 10; // round to the pitcher's marks
  p.thickMark = mark(S.pitcher * 0.43); p.lightMark = mark(S.pitcher * 0.71); // 350 pitcher: 150 / 250 marks
  const cap = r.froth === "thick" ? p.thickMark : mark(S.pitcher * 0.57); // foam roughly doubles thick, +25% silky
  p.frothCap = cap;
  p.frothBatches = r.froth !== "none" && p.milkTotal ? Math.ceil(p.milkTotal / cap) : 0;
  // Butterscotch sauce and cookies are sweet already, so frappes with them take one notch less sugar.
  p.sugarTsp = r.instant ? 0 : Math.max(0, SWEET[S.sweet] - (r.frappe && r.frappe !== "darkchoc" ? 1 : 0)) * n;
  p.cocoaTbsp = (r.cocoa || 0) * n;
  p.ice = (r.ice || 0) * n;
  // Whipped coffee triples in volume: keep each batch's liquid (3 x 15 ml per spoon each) under a third of the pitcher
  const whipMax = Math.max(2, Math.floor(S.pitcher / 135));
  p.whipBatches = r.instant ? Math.ceil(Math.max(2, r.instant * n) / whipMax) : 0;
  p.whipPer = r.instant ? Math.ceil(Math.max(2, r.instant * n) / p.whipBatches) : 0;
  p.instantTbsp = p.whipBatches * p.whipPer;
  p.hotWaterTotal = p.waterPer * n;
  p.blendBatches = r.frappe ? Math.ceil(n / 3) : 0; // a 1.5 litre blender jug fits about 3 frappes with their ice
  p.sauceTbsp = r.frappe === "butterscotch" ? 2 * n : 0;
  p.cookies = r.frappe === "cookies" ? 4 * n : 0; // 3 blended + 1 crushed on top
  p.creminaTsp = r.italian && p.sugarTsp ? Math.max(1, Math.round(p.sugarTsp / 3)) : 0; // first coffee whipped into the sugar
  // Time: ~8 min per brew + 3 min cool/refill between brews, + 4 min prep
  p.minutes = r.instant ? 6 + Math.ceil(n/2) : p.brews * 8 + Math.max(0, p.brews - 1) * 3 + 4 + (p.frothBatches > 1 ? p.frothBatches - 1 : 0)
    + (S.grinderType === "manual" && coffeeSource(S) === "beans" ? Math.ceil(p.grams / 10) : 0) // hand grinding: ~1 min per 10 g
    + (r.frappe ? 10 + p.blendBatches * 2 : 0) + (r.italian ? 3 : 0); // chilling and blending; low heat is slower
  return p;
}
