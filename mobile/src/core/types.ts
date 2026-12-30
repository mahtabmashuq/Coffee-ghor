// Shared shapes for the Coffee Ghor core. Types only: nothing here exists at run time.
// The save format is the web app's (localStorage key coffee-ghor-v1), so progress codes work both ways.

export type DrinkId =
  | "moka" | "italian" | "americano" | "cappuccino" | "latte" | "flatwhite" | "mocha" | "doodh"
  | "icedlatte" | "icedmocha" | "dalgona" | "fbutterscotch" | "fdarkchoc" | "fcookies";
export type StrengthId = "halka" | "normal" | "kora"; // Mild, Normal, Strong
export type SweetId = "none" | "kom" | "normal" | "beshi"; // No sugar, Less, Normal, More
export type SourceId = "auto" | "beans" | "ground";
export type RoastId = "light" | "medium" | "mdark" | "dark" | "unknown";
export type GrinderStatus = "ok" | "check" | "broken";
export type GrinderType = "electric" | "manual" | "none";
export type MokaSize = 1 | 2 | 3 | 4 | 6 | 9 | 12;
export type Lang = "en" | "bn";
export type View = "pick" | "setup" | "cook" | "done";
export type IngredientId =
  | "beans" | "ground" | "instant" | "milk" | "sugar" | "cocoa" | "ice" | "condensed" | "cinnamon" | "vanilla"
  | "butterscotch" | "cookies" | "cream";
export type ToolId = "kettle" | "scale" | "thermo" | "flask" | "blender";
export type PantryId = IngredientId | ToolId;
export type IssueId = "bitter" | "sour" | "weak" | "burnt" | "foam" | "sweet" | "plain" | "icy";
export type CatId = "drinks" | "moka" | "beans" | "milk" | "safety";
export type BadgeId =
  | "first" | "regular" | "explorer" | "menu" | "milk" | "perfect" | "crowd" | "streak" | "chef" | "safety" | "scholar";

/** [English, Banglish] */
export type Pair = [en: string, bn: string];

export type Recipe = {
  id: DrinkId;
  name: string;
  desc: string;
  coffee: number; // ml of moka coffee per person
  water: number; // ml of hot water per person
  milk: number; // ml per person
  ratio?: [min: number, max: number]; // milk (or water) per part coffee
  milkMode?: "hot" | "cold" | "boil";
  froth: "thick" | "light" | "none";
  fixed?: true; // the basket dose is fixed, so strength does not apply
  italian?: true;
  cocoa?: number; // tbsp per person
  condensedOpt?: true;
  ice?: number; // cubes per person
  instant?: number; // tbsp of instant coffee per person
  frappe?: "butterscotch" | "darkchoc" | "cookies";
};

export type RoastInfo = {
  lbl: string;
  pulse: Pair;
  water: Pair;
  heat: Pair;
  pull: Pair;
  black: string; // advice for black drinks
  milk: string; // advice for milk drinks
};

/** One person's cup. */
export type CupRating = { rating: number; issues: IssueId[] };

/** One finished drink. `t` (ms) is its id: no two entries share one. */
export type LogEntry = {
  d: DrinkId;
  n: number; // people
  t: number;
  rating: number; // average of the cups, 0 while unrated
  issues: IssueId[];
  ratings?: CupRating[]; // one per person who rated
  bonus?: number; // SPECIAL_XP when it was Today's Special
};

/** What drinks folded out of the log had earned. */
export type Past = { xp: number; cups: number; milk: number; specials: number; drinks: DrinkId[] };

export type State = {
  drink: DrinkId;
  people: number;
  strength: StrengthId;
  sweet: SweetId;
  source: SourceId;
  roast: RoastId;
  grinder: GrinderStatus;
  mokaWater: number; // ml in the base
  mokaCoffee: number; // g in the basket
  yieldPct: number; // % of the water that comes out as coffee
  pitcher: number; // ml
  mokaSize: MokaSize;
  grinderType: GrinderType;
  setupDone: boolean;
  inv: Record<PantryId, boolean>;
  view: View;
  step: number;
  lang: Lang; // steps and advice only
  seenLearn: boolean;
  installSeen: boolean;
  appWelcomed: boolean;
  log: LogEntry[]; // oldest first
  learned: Record<string, true>; // lesson id
  quiz: Partial<Record<CatId, number>>; // best score
  past: Past;
  badges: BadgeId[];
  seenBadges: BadgeId[] | null; // null: Learn has never been opened
};

export type Plan = {
  n: number;
  coffeePer: number;
  waterPer: number;
  coffeeTotal: number;
  yieldPerBrew: number;
  brews: number;
  grams: number;
  tbsp: number;
  grindBatches: number;
  leftover: number;
  warmWater: number;
  milkPer: number;
  milkTotal: number;
  thickMark: number;
  lightMark: number;
  frothCap: number;
  frothBatches: number;
  sugarTsp: number;
  cocoaTbsp: number;
  ice: number;
  whipBatches: number;
  whipPer: number;
  instantTbsp: number;
  hotWaterTotal: number;
  blendBatches: number;
  sauceTbsp: number;
  cookies: number;
  creminaTsp: number;
  minutes: number;
};

/** The kitchen scene a step plays. "serve" draws the finished drink from the recipe. */
export type SceneId =
  | "spoons" | "whip" | "glass" | "creamtop" | "kettle" | "crank" | "grind" | "measure" | "water" | "basket"
  | "sugar" | "heat" | "brew" | "cool" | "cremina" | "again" | "chill" | "blend" | "milk" | "froth" | "serve";
/** n: how many (glasses, or brews still to go). cold: cold water. low: low flame. thick: thick foam. */
export type SceneOptions = { n?: number; cold?: boolean; low?: boolean; thick?: boolean };

export type Step = {
  a: SceneId;
  o?: SceneOptions;
  t: string; // title, plain text
  d: string; // details, with **bold**: pass it to parseBold()
  timer?: number; // seconds
};

/** A setting change offered with advice: [state key, new value, button label]. Pass it to applyFix(). */
export type Fix = ["strength", StrengthId, string] | ["sweet", SweetId, string];
export type Advice = { t: string; d: string; fix?: Fix | null };

export type Segment = { text: string; bold: boolean };
export type LessonBlock = { type: "p"; segments: Segment[] } | { type: "ul"; items: Segment[][] };
export type Lesson = { id: string; t: string; body: LessonBlock[] };
/** q: question, o: options, a: index of the right one, w: why. */
export type QuizQuestion = { q: string; o: string[]; a: number; w: string };
export type Category = { id: CatId; icon: string; name: string; sub: string; lessons: Lesson[]; quiz: QuizQuestion[] };
