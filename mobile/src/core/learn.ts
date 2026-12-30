// Learn: categories, lessons and quizzes. The words are the web app's; its HTML is now paragraphs, lists and bold segments.
import type { CatId, Category, LessonBlock, Segment, State } from "./types.ts";

type Part = string | Segment;
const B = (text: string): Segment => ({ text, bold: true });
const segs = (parts: Part[]): Segment[] => parts.map(x => (typeof x === "string" ? { text: x, bold: false } : x));
const p = (...parts: Part[]): LessonBlock => ({ type: "p", segments: segs(parts) });
const ul = (...items: Part[][]): LessonBlock => ({ type: "ul", items: items.map(segs) });

export const CATS: Category[] = [
  { id: "drinks", icon: "cup", name: "The Drinks", sub: "What makes each one different",
    lessons: [
      { id: "d1", t: "Espresso and Americano", body: [
        p("Espresso is a small, strong shot of coffee. A café machine pushes water through the coffee at about 9 bar of pressure. A moka pot works at 1-2 bar, so moka coffee is close to espresso, a little less intense, and without the golden foam on top (crema)."),
        p("An ", B("Americano"), " is espresso topped up with hot water: the same coffee, as a longer, milder cup."),
      ] },
      { id: "d2", t: "Cappuccino, Latte, Flat White", body: [
        p("All three are espresso plus milk. The difference is how much milk and how much foam:"),
        ul(
          [B("Cappuccino:"), " roughly equal parts coffee, hot milk and thick foam. The strongest-tasting of the three."],
          [B("Latte:"), " lots of milk with a thin layer of foam. The mildest."],
          [B("Flat White:"), " more coffee than a latte and less milk, with silky foam that sits almost flat."],
        ),
      ] },
      { id: "d3", t: "Mocha and Café au Lait", body: [
        p("A ", B("Mocha"), " is a latte with chocolate. Mix the cocoa, sugar and a little hot coffee into a paste first, or it goes lumpy."),
        p("A ", B("Café au Lait"), " is coffee mixed into hot milk, with the milk as the star. Our home version boils and sweetens the milk."),
      ] },
      { id: "d4", t: "Iced drinks and Whipped Coffee", body: [
        p("Sugar won't dissolve in cold drinks, so always stir it into the hot coffee before adding ice and cold milk."),
        p(B("Whipped Coffee"), " (also called Dalgona) is instant coffee, sugar and hot water in equal parts, whipped until thick and spooned over cold milk."),
      ] },
      { id: "d5", t: "Frappes", body: [
        p("A ", B("Frappe"), " is coffee, milk and ice blended until thick and frosty. The secret is ", B("cold coffee"), ": hot coffee melts the ice and you get a watery drink. Stir the sugar in while the coffee is still hot, then chill it."),
        p("Blend on low first, then high for 30-45 seconds. Freeze leftover coffee in an ice tray and use those cubes for a frappe that never goes weak."),
      ] },
    ],
    quiz: [
      { q: "Which drink has the most milk?", o: ["Cappuccino", "Latte", "Flat White"], a: 1, w: "A latte has the most milk and the thinnest foam." },
      { q: "An Americano is espresso plus…", o: ["Hot water", "Hot milk", "Ice cream"], a: 0, w: "Hot water makes it a longer, milder black coffee." },
      { q: "Why stir sugar into the coffee before adding ice?", o: ["It looks nicer", "Sugar won't dissolve in cold liquid", "It makes it stronger"], a: 1, w: "Sugar dissolves easily in hot coffee but sits at the bottom of a cold drink." },
    ] },
  { id: "moka", icon: "moka", name: "Moka Pot", sub: "Get a smooth, not bitter, brew",
    lessons: [
      { id: "m1", t: "Start with hot water", body: [
        p("Pour hot water from the kettle into the base. Cold water means the pot sits on the stove much longer, and the coffee in the basket starts to cook and turn bitter."),
      ] },
      { id: "m2", t: "Fill level, never press", body: [
        p("Fill the basket to the top and level it with a finger. Don't press it down: a moka pot isn't an espresso machine. Pressing makes the pressure too high, which gives bitter coffee and is a safety risk."),
      ] },
      { id: "m3", t: "Take it off early", body: [
        p("The coffee should flow slowly, like honey. When it turns pale yellow or you hear a gurgle, take it off the heat immediately. The last part of the brew is the most bitter."),
      ] },
      { id: "m4", t: "Cool the base", body: [
        p("Run the base under cold water for 5 seconds. That stops the brewing instantly, so no extra bitterness is pulled through."),
      ] },
      { id: "m5", t: "A new pot", body: [
        p("Before first use, brew 3 times with only water and throw it away. This removes the factory smell. The rubber ring has a front and back: fitted upside down, it leaks."),
      ] },
      { id: "m6", t: "Cleaning", body: [
        p("Wash with hot water only, no soap (on aluminium it ruins the taste). Let it dry completely before screwing it back together. Check the rubber gasket once a month."),
      ] },
      { id: "m7", t: "The Italian way", body: [
        p("The moka pot was invented in Italy in 1933, and most Italian homes still use one every day. The traditional way: ", B("fresh cold water"), " to just below the valve, the basket filled and levelled but never pressed, ", B("low heat"), " with the lid open, and off the heat at the first gurgle. Then stir the coffee in the top, because the first coffee out is strong and the last is light."),
        p(B("Cremina:"), " pour the first few drops of coffee onto sugar and beat it hard with a teaspoon until pale and creamy. A spoon of it on top of each cup gives a sweet, golden foam, like a café crema."),
      ] },
    ],
    quiz: [
      { q: "When should you take the pot off the heat?", o: ["When the top is full", "As soon as it gurgles or turns pale", "After 10 minutes"], a: 1, w: "The last part of the brew is the most bitter, so stop early." },
      { q: "How should the coffee basket be filled?", o: ["Level, not pressed", "Pressed down hard", "Half full"], a: 0, w: "Level and loose. Pressing raises the pressure too much." },
      { q: "Why start with hot water in the base?", o: ["It protects the gasket", "Less time on the stove, so less bitterness", "It makes more coffee"], a: 1, w: "The pot spends less time heating, so the coffee doesn't cook." },
    ] },
  { id: "beans", icon: "bean", name: "Beans & Grinding", sub: "Roasts, grind size, freshness",
    lessons: [
      { id: "b1", t: "How to tell the roast", body: [
        ul(
          [B("Light:"), " light brown, dry, no oil. Packets say Light, Breakfast or Filter."],
          [B("Medium:"), " milk-chocolate brown, dry. Medium or House blend."],
          [B("Medium-Dark:"), " dark chocolate colour, a few oily spots. Full City or Vienna."],
          [B("Dark:"), " almost black, shiny with oil. Dark, Espresso roast, French or Italian."],
        ),
        p("For a moka pot with milk, Medium or Medium-Dark is easiest."),
      ] },
      { id: "b2", t: "Grind size", body: [
        p("For a moka pot, grind until it's ", B("like table salt"), ": coarser than espresso, finer than filter. Our blade grinder isn't perfectly even, so use short pulses, shake it in between, and don't put in more than 30 g at once. Running it too long heats the blade and spoils the flavour."),
      ] },
      { id: "b3", t: "Keeping beans fresh", body: [
        p("Coffee tastes best within 15 minutes of grinding. Store beans in an airtight jar, away from sunlight and heat. Not in the fridge: moisture and smells get in."),
      ] },
    ],
    quiz: [
      { q: "Moka pot coffee should be ground like…", o: ["Flour", "Table salt", "Coarse sea salt"], a: 1, w: "Table salt texture. Finer clogs the pot and turns bitter." },
      { q: "Which roast is shiny with oil?", o: ["Light", "Medium", "Dark"], a: 2, w: "The longer the roast, the more oil comes to the surface." },
      { q: "Where should beans be stored?", o: ["In the fridge", "Airtight jar, out of the sun", "Open bowl by the stove"], a: 1, w: "Air, light, heat and moisture all make coffee go stale." },
    ] },
  { id: "milk", icon: "milk", name: "Milk & Foam", sub: "Temperature and frothing",
    lessons: [
      { id: "k1", t: "The right temperature", body: [
        p("Aim for 60-65°C: steaming, small bubbles at the edge, but not boiling. A quick test: you can hold the pitcher for about 3 seconds before it's too hot. Boiled milk won't foam well and loses its natural sweetness."),
      ] },
      { id: "k2", t: "Frother speeds", body: [
        p("The frother only makes foam, it doesn't heat. Click once to turn it on, double-click to change speed."),
        ul(
          [B("FAST:"), " thick foam for cappuccino and whipped coffee."],
          [B("MEDIUM:"), " silky foam for latte and flat white."],
        ),
        p("Put it in the milk before switching it on, or it splashes."),
      ] },
      { id: "k3", t: "How much milk to froth", body: [
        p("Foam roughly doubles the volume. For a cappuccino, don't fill the pitcher past the 150 mark (about 40%). Full-cream milk gives the best foam; low-fat makes more bubbles, but they're watery."),
      ] },
      { id: "k4", t: "Looking after the frother", body: [
        p("Charge it with a normal 5V phone charger, for no more than 2 hours. A fast charger can damage it. Charge it every 3 months even when unused. After washing, don't store it whisk-up, or water runs inside."),
      ] },
    ],
    quiz: [
      { q: "Best milk temperature for a latte?", o: ["About 40°C", "60-65°C", "Boiling"], a: 1, w: "Hot enough to steam, not so hot it stops foaming." },
      { q: "Which speed for thick cappuccino foam?", o: ["FAST", "MEDIUM", "It doesn't matter"], a: 0, w: "FAST pulls in more air for stiffer foam." },
      { q: "Which milk makes the best foam?", o: ["Full-cream", "Low-fat", "Condensed"], a: 0, w: "The fat makes foam creamy and stable." },
    ] },
  { id: "safety", icon: "shield", name: "Safety", sub: "Valve, grinder and charging",
    lessons: [
      { id: "s1", t: "The safety valve", body: [
        p("The little valve on the side of the moka base releases pressure if something blocks the coffee. Never fill water above it, never cover it, and never press the coffee down. The whole pot gets very hot: always use a cloth."),
      ] },
      { id: "s2", t: "Grinder check after salt water", body: [
        p("Salt water can cause short circuits and rust. Before plugging it in:"),
        ul(
          ["Unplug, wipe the blade and chamber. Wipe salt marks with a damp cloth, then a dry one."],
          ["Dry for at least 48 hours somewhere airy."],
          ["Check the cord and pins for black or green corrosion. If you see any, don't use it."],
          ["Run it empty for 3 seconds. Burning smell, sparks or odd noises: stop and don't use it again."],
          ["Grind 10 g of beans and throw it away. Then use it as normal."],
        ),
      ] },
      { id: "s3", t: "Charging the frother", body: [
        p("Use a normal phone charger, not a fast charger, and unplug it after 2 hours. Never charge it while wet."),
      ] },
    ],
    quiz: [
      { q: "The water in the moka base should be…", o: ["Above the valve", "Just below the valve", "As full as possible"], a: 1, w: "Just below the valve, so it can release pressure if needed." },
      { q: "The grinder got salt water on it. First you should…", o: ["Plug it in to test", "Dry it 48 hours and check for corrosion", "Rinse the motor"], a: 1, w: "Water plus electricity is dangerous. Dry it fully and inspect it first." },
      { q: "How should you charge the frother?", o: ["Fast charger", "Normal 5V charger, under 2 hours", "Overnight"], a: 1, w: "Fast chargers and long charging can damage the battery." },
    ] },
];

export const catById = (id: CatId): Category => CATS.find(c => c.id === id) || CATS[0];
/** Lessons learned plus best quiz score, out of the total. */
export function catProgress(S: State, c: Category): { done: number; total: number } {
  return { done: c.lessons.filter(l => S.learned[l.id]).length + (S.quiz[c.id] || 0), total: c.lessons.length + c.quiz.length };
}
/** Right answers in one go at a quiz. picks[i] is the option chosen for question i. */
export const scoreQuiz = (c: Category, picks: (number | null | undefined)[]): number => c.quiz.filter((q, i) => picks[i] === q.a).length;
