// Drinks, equipment and pantry tables, word for word from the web app's app.js.
import type { DrinkId, GrinderStatus, GrinderType, IngredientId, MokaSize, Recipe, RoastId, RoastInfo, SourceId, State, StrengthId, SweetId, ToolId } from "./types.ts";

/* ---------- Drinks (per person) ---------- */
// coffee: moka coffee ml, water: hot water ml, milk: ml, milkMode: hot|cold|boil, froth: thick|light|none
export const RECIPES: Recipe[] = [
  { id:"moka", name:"Espresso", desc:"Strong and black, in a small cup. Made in the moka pot.", coffee:50, water:0, milk:0, froth:"none", fixed:true },
  { id:"italian", name:"Italian Moka", desc:"Moka coffee the Italian way: cold water, low heat, a sweet whipped cremina on top.", coffee:50, water:0, milk:0, froth:"none", fixed:true, italian:true },
  { id:"americano", name:"Americano", desc:"Espresso topped up with hot water. Lighter black coffee.", coffee:60, water:120, milk:0, ratio:[1.5,3], froth:"none" },
  { id:"cappuccino", name:"Cappuccino", desc:"Espresso, hot milk and a thick layer of foam.", coffee:60, water:0, milk:100, ratio:[1.3,2.2], milkMode:"hot", froth:"thick" },
  { id:"latte", name:"Latte", desc:"Lots of milk, a thin layer of foam. Mild and creamy.", coffee:60, water:0, milk:180, ratio:[2.5,4], milkMode:"hot", froth:"light" },
  { id:"flatwhite", name:"Flat White", desc:"More coffee, less milk, smooth silky foam.", coffee:70, water:0, milk:110, ratio:[1.3,2], milkMode:"hot", froth:"light" },
  { id:"mocha", name:"Mocha", desc:"A latte with chocolate. For a sweet tooth.", coffee:60, water:0, milk:150, ratio:[2,3.5], milkMode:"hot", froth:"light", cocoa:1 },
  { id:"doodh", name:"Café au Lait", desc:"Coffee stirred into boiled, sweetened milk. Home style.", coffee:45, water:0, milk:160, ratio:[2.5,4], milkMode:"boil", froth:"light", condensedOpt:true },
  { id:"icedlatte", name:"Iced Latte", desc:"Espresso, cold milk and ice. For hot days.", coffee:60, water:0, milk:150, ratio:[2,3.5], milkMode:"cold", froth:"none", ice:5 },
  { id:"icedmocha", name:"Iced Mocha", desc:"An iced latte with chocolate.", coffee:60, water:0, milk:150, ratio:[2,3.5], milkMode:"cold", froth:"none", ice:5, cocoa:1 },
  { id:"dalgona", name:"Whipped Coffee", desc:"Whipped instant coffee on cold milk. No moka pot needed.", coffee:0, instant:1, water:0, milk:200, milkMode:"cold", froth:"none", ice:4 },
  // Frappes: chilled moka coffee blended with milk and ice. Needs a blender.
  { id:"fbutterscotch", name:"Butterscotch Frappe", desc:"Iced coffee blended smooth with butterscotch sauce.", coffee:60, water:0, milk:120, ratio:[1.5,3], milkMode:"cold", froth:"none", ice:8, frappe:"butterscotch" },
  { id:"fdarkchoc", name:"Dark Chocolate Frappe", desc:"Blended iced coffee with rich dark chocolate.", coffee:60, water:0, milk:120, ratio:[1.5,3], milkMode:"cold", froth:"none", ice:8, cocoa:2, frappe:"darkchoc" },
  { id:"fcookies", name:"Cookies & Creme Frappe", desc:"Blended with chocolate cookies and vanilla. Creamy and sweet.", coffee:45, water:0, milk:140, ratio:[2,3.5], milkMode:"cold", froth:"none", ice:8, frappe:"cookies" }
];
export const STRENGTH: Record<StrengthId, number> = { halka:0.75, normal:1, kora:1.3 };
export const STRENGTH_LBL: Record<StrengthId, string> = { halka:"Mild", normal:"Normal", kora:"Strong" };
export const SWEET: Record<SweetId, number> = { none:0, kom:1, normal:2, beshi:3 };
export const SWEET_LBL: Record<SweetId, string> = { none:"No sugar", kom:"Less", normal:"Normal", beshi:"More" };
// Per roast: grind time, water temp, heat, when to take off. Step texts are [en, bn].
export const ROASTS: Record<RoastId, RoastInfo> = {
  light:  { lbl:"Light",
            pulse:["about 15-18 seconds in total. Light beans are hard, so grind a little finer.", "mot 15-18 sec. Light beans shokto, tai ektu beshi mihi korte hobe."],
            water:["Bring it to a full boil. Light roasts need more heat to bring out the flavour.", "Puro fute uthle namao. Light roast e beshi gorom lage flavor ber korte."],
            heat:["medium","medium"],
            pull:["Let light roasts run a little longer, but take it off as soon as it starts gurgling.", "Light roast e dhara ektu beshi cholte dao, kintu gurgle shuru holei namao."],
            black:"Light roast is best black: fruity, slightly sour.", milk:"Light roast gets lost in milk. Pick \"Strong\", or try Espresso or Americano." },
  medium: { lbl:"Medium", pulse:["about 12-15 seconds in total.","mot 12-15 sec."], water:["Heat until just before it boils.","Fute uthar thik age porjonto."], heat:["medium-low","medium-low"], pull:["",""],
            black:"Medium roast: balanced, good black.", milk:"Medium roast: balanced, good with milk." },
  mdark:  { lbl:"Medium-Dark", pulse:["about 10-12 seconds in total.","mot 10-12 sec."], water:["Heat until just before it boils.","Fute uthar thik age porjonto."], heat:["medium-low","medium-low"],
            pull:["Take it off as soon as the stream starts turning pale.","Dhara halka rong hote shuru korlei namao."],
            black:"Medium-dark can taste a bit bitter black. Try \"Mild\" strength.", milk:"Medium-dark with milk is a perfect match. Chocolatey." },
  dark:   { lbl:"Dark",
            pulse:["about 8-10 seconds in total. Dark beans are soft and grind fast. Too long turns them to powder and makes it bitter.", "mot 8-10 sec. Dark beans naram, taratari guro hoy. Beshi chalale powder hoye tita hobe."],
            water:["Boil, then let it cool for 1 minute before pouring.","Fute uthle 1 min thanda hote dao, tarpor dhalo."], heat:["low","kom"],
            pull:["Take dark roasts off EARLY, as soon as the stream turns pale. Dark roasts go bitter fast.","Dark roast e AGE namao: dhara halka hote shuru korlei. Dark taratari tita hoy."],
            black:"Dark roast is very bitter black. Add more water to the Americano, or pick \"Mild\".", milk:"Dark roast is best with milk and chocolate. The milk hides the bitterness." },
  unknown:{ lbl:"Not sure", pulse:["about 12-15 seconds in total.","mot 12-15 sec."], water:["Heat until just before it boils.","Fute uthar thik age porjonto."], heat:["medium-low","medium-low"], pull:["",""],
            black:"Roast unknown, so the app assumes medium. See \"Beans & Grinding\" in Learn.", milk:"Roast unknown, so the app assumes medium. See \"Beans & Grinding\" in Learn." }
};
export const BLACK: DrinkId[] = ["moka","italian","americano"];

/* ---------- Pantry and equipment ---------- */
/** Pantry rows: [icon, label, note] */
export const INGREDIENTS: Record<IngredientId, [icon: string, label: string, note: string]> = {
  beans:["bean","Whole coffee beans","Need the grinder"],
  ground:["bean","Ground coffee","Works even if the grinder is broken"],
  instant:["can","Instant coffee","For Whipped Coffee"],
  milk:["milk","Milk","Full-cream milk makes the best foam"],
  sugar:["sugar","Sugar",""],
  cocoa:["choc","Cocoa powder or chocolate","For Mocha"],
  ice:["ice","Ice","For iced drinks"],
  condensed:["can","Condensed milk","Optional, for Café au Lait"],
  cinnamon:["leaf","Cinnamon","Optional topping for Cappuccino"],
  vanilla:["drop","Vanilla essence","Optional, for a vanilla Latte"],
  butterscotch:["drop","Butterscotch or caramel sauce","For Butterscotch Frappe"],
  cookies:["cookie","Chocolate sandwich cookies","Like Oreo, for Cookies & Creme Frappe"],
  cream:["milk","Whipped cream","Optional topping for Frappes"]
};
export const TOOLS: Record<ToolId, [icon: string, label: string, note: string]> = {
  kettle:["kettle","Kettle","Without one, the app has you heat water in a pot"],
  scale:["scale","Kitchen scale","With one, amounts are shown in grams. Without, in spoons"],
  thermo:["thermo","Milk thermometer","Lets you hit the right milk temperature exactly"],
  flask:["flask","Flask or insulated jug","Keeps coffee hot between moka brews"],
  blender:["blender","Blender","Needed for Frappes"]
};
// Standard stovetop moka pots: cups -> [water to just below the valve (ml), coffee in a level basket (g)]
export const MOKA: Record<MokaSize, [water: number, coffee: number]> = { 1:[60,7], 2:[100,12], 3:[150,16], 4:[200,20], 6:[300,28], 9:[450,40], 12:[600,55] };
export const PITCHERS: number[] = [350, 500, 600, 1000];
/** [icon, label, note] */
export const GRINDERS: Record<GrinderType, [icon: string, label: string, note: string]> = { electric:["grinder","Electric grinder","Blade grinder with a button"], manual:["crank","Manual grinder","Hand crank with a grind setting"], none:["can","No grinder","I buy ground coffee"] };
export const MOKA_SIZES = Object.keys(MOKA).map(Number) as MokaSize[];

export const drinkIds = (): DrinkId[] => RECIPES.map(r => r.id);
export const recipeById = (id: DrinkId): Recipe => RECIPES.find(r => r.id === id) || RECIPES[0];
/** The drink that is picked now. */
export const recipe = (S: State): Recipe => recipeById(S.drink);
export const roast = (S: State): RoastInfo => ROASTS[S.roast] || ROASTS.medium;

/* ---------- Pantry screen labels ---------- */
export const GRINDER_STATUS_LBL: Record<GrinderStatus, string> = { ok:"Working", check:"Needs checking", broken:"Broken" };
export const SOURCE_LBL: Record<SourceId, string> = { auto:"Auto", beans:"Grind beans", ground:"Ground coffee" };
export type TuneKey = "mokaWater" | "mokaCoffee" | "yieldPct";
/** "Fine-tune your moka pot": the number boxes and what they accept. */
export const TUNE: Record<TuneKey, { label: string; note: string; min: number; max: number }> = {
  mokaWater: { label:"Water in the base", note:"Up to just below the valve, ml", min:50, max:600 },
  mokaCoffee: { label:"Coffee in the basket", note:"Filled level, grams", min:5, max:60 },
  yieldPct: { label:"Coffee yield", note:"% of the water that comes out as coffee, usually 80-90", min:50, max:100 }
};
/** The frothing marks for a pitcher: thick foam up to one, silky up to the other. */
export const pitcherMarks = (ml: number): { thick: number; light: number } => ({ thick: Math.round(ml * 0.43 / 10) * 10, light: Math.round(ml * 0.71 / 10) * 10 });
/** Pitcher sizes to offer, including an odd one from an older save. */
export const pitcherOptions = (S: State): number[] => (PITCHERS.includes(S.pitcher) ? PITCHERS : [...PITCHERS, S.pitcher].sort((a, b) => a - b));
