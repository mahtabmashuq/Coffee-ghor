// What a drink's setup screen shows, as data: options, notes, "You'll need" and the start button.
import { advice } from "./advice.ts";
import { coffeeSource, grinderOk, missing, plan } from "./plan.ts";
import { BLACK, recipe, roast } from "./recipes.ts";
import { buildSteps } from "./steps.ts";
import type { Plan, Recipe, State } from "./types.ts";
import { aAn, plural } from "./util.ts";

/** Which option groups this drink has. */
export const setupOptions = (S: State, r: Recipe): { strength: boolean; roast: boolean; sweet: boolean; source: boolean } => ({
  strength: !r.instant && !r.fixed,
  roast: !!r.coffee,
  sweet: !r.instant,
  source: S.inv.beans && grinderOk(S) && S.inv.ground && !!r.coffee
});

export type LastTime = { rating: number; raters: number; detail: string | null; text: string };
/** The last rated time this drink was made, with the advice that came of it. */
export function lastTime(S: State, r: Recipe): LastTime | null {
  const last = [...S.log].reverse().find(x => x.d === r.id && x.rating);
  if (!last) return null;
  const a = last.issues.length ? advice(S, last.issues[0], r) : null, raters = (last.ratings || []).length;
  return { rating: last.rating, raters: Math.max(1, raters), detail: raters > 1 ? `${last.rating.toFixed(1)} from ${raters} people` : null,
    text: a ? a.t + " " + a.d : S.lang === "bn" ? "Darun hoyechilo. Abar same!" : "You loved it. Same again!" };
}

export type SetupNote = { kind: "bad" | "warn" | "tip"; title: string; text: string };
/** Warnings and tips under the options, in order. */
export function setupNotes(S: State, r: Recipe, p: Plan = plan(S, r)): SetupNote[] {
  const out: SetupNote[] = [], miss = missing(S, r);
  if (miss.length) out.push({ kind: "bad", title: "Can't make this yet.", text: `You need: ${miss.join(", ")}. Update the Pantry tab, or pick another drink.` });
  if (r.coffee && S.grinderType === "electric" && S.grinder !== "ok" && S.inv.beans) out.push({ kind: "warn", title: "The grinder hasn't been checked.",
    text: "Running it after salt-water exposure risks a short circuit or rust. There's a checklist in Learn → Safety. Use ground coffee until then." });
  if (p.brews >= 3) out.push({ kind: "warn", title: `${p.brews} moka brews, about ${p.minutes} minutes.`,
    text: `One pot makes at most ${p.yieldPerBrew} ml at a time. To save time, pick "Mild" strength, or give half the group an Americano.` });
  if (r.coffee) { const ro = roast(S); out.push({ kind: "tip", title: `${ro.lbl} roast in ${aAn(r.name)}`, text: BLACK.includes(r.id) ? ro.black : ro.milk }); }
  return out;
}

export type NeedRow = { label: string; value: string };
/** The "You'll need" list. */
export function needRows(S: State, r: Recipe, p: Plan = plan(S, r)): NeedRow[] {
  const out: NeedRow[] = [], row = (label: string, value: string) => { out.push({ label, value }); };
  if (r.instant) {
    row("Instant coffee", p.instantTbsp + " tbsp"); row("Sugar", p.instantTbsp + " tbsp"); row("Hot water", p.instantTbsp + " tbsp");
  } else {
    row(coffeeSource(S) === "beans" ? "Coffee beans" : "Ground coffee", S.inv.scale ? `${p.grams} g` : `${p.tbsp} tbsp (about ${p.grams} g)`);
    row("Moka brews", plural(p.brews, "brew", "brews"));
    row("Brewed coffee", p.coffeeTotal + " ml");
    if (p.hotWaterTotal) row("Extra hot water", p.hotWaterTotal + " ml");
  }
  if (p.milkTotal) row("Milk", p.milkTotal + " ml");
  if (p.sugarTsp) row("Sugar", p.sugarTsp + " tsp");
  if (p.cocoaTbsp) row("Cocoa", p.cocoaTbsp + " tbsp");
  if (p.ice) row("Ice", plural(p.ice, "cube", "cubes"));
  if (p.sauceTbsp) row("Butterscotch sauce", p.sauceTbsp + " tbsp + a drizzle");
  if (p.cookies) row("Chocolate cookies", plural(p.cookies, "cookie", "cookies"));
  return out;
}

export type SetupView = {
  recipe: Recipe;
  plan: Plan;
  missing: string[];
  options: ReturnType<typeof setupOptions>;
  last: LastTime | null;
  notes: SetupNote[];
  need: NeedRow[];
  stepCount: number;
  resumeStep: number | null; // step index to resume at: offer "Start over from step 1" too
  start: { enabled: boolean; label: string; note: string };
};
/** The whole setup screen for a drink (the picked one by default). */
export function setupView(S: State, r: Recipe = recipe(S)): SetupView {
  const p = plan(S, r), miss = missing(S, r), n = buildSteps(S, r, p, "en").length, resume = !miss.length && S.step > 0 && S.step < n;
  return { recipe: r, plan: p, missing: miss, options: setupOptions(S, r), last: lastTime(S, r), notes: setupNotes(S, r, p), need: needRows(S, r, p),
    stepCount: n, resumeStep: resume ? S.step : null,
    start: { enabled: !miss.length, label: miss.length ? "Missing " + plural(miss.length, "item", "items") : resume ? `Resume at step ${S.step + 1}` : "Start making",
             note: `${n} steps · about ${p.minutes} min` } };
}
