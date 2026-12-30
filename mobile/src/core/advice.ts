// Rating feedback: what to change next time. Word for word from the web app.
import { SWEET } from "./recipes.ts";
import type { Advice, IssueId, Recipe, State, SweetId } from "./types.ts";

const SWEETS = Object.keys(SWEET) as SweetId[]; // least to most

/* ---------- Rating feedback: what to change next time ---------- */
/** [chip label, whether it applies to this drink] */
export const ISSUES: Record<IssueId, [label: string, applies: (r: Recipe) => boolean]> = {
  bitter:["Too bitter", r => !r.instant],
  sour:["Sour or thin", r => !r.instant],
  weak:["Too weak", () => true],
  burnt:["Burnt taste", r => !r.instant],
  foam:["Foam was poor", r => r.froth !== "none" || !!r.instant],
  sweet:["Too sweet", () => true],
  plain:["Not sweet enough", () => true],
  icy:["Watery or icy", r => !!r.frappe]
};
// Advice follows the EN | BN switch, like the steps. Drink names stay English.
export function advice(S: State, issue: IssueId, r: Recipe): Advice {
  const bn = S.lang === "bn", L = (en: string, b: string) => bn ? b : en, ro = S.roast;
  // Grind fixes depend on the grinder: pulses for electric, clicks for manual, nothing for pre-ground
  const G = { electric:["try shorter grinder pulses","Grinder er pulse ektu choto koro"], manual:["set the grinder one click coarser","Grinder 1 click mota koro"], none:["",""] }[S.grinderType];
  const F = { electric:["Pulse the grinder a few seconds longer","Grinder koyek second beshi chalao"], manual:["Set the grinder one click finer","Grinder 1 click mihi koro"], none:["",""] }[S.grinderType];
  switch (issue){
    case "bitter": return { t:L("Take it off the heat earlier.","Aro age chula theke namao."),
      d:L(`Bitterness comes from the last part of the brew. Remove the pot the moment it starts gurgling, and cool the base straight away.${G[0] ? " Also " + G[0] + " for a slightly coarser grind." : ""}${ro === "dark" || ro === "mdark" ? " With a darker roast, \"Mild\" strength helps too." : ""}`,
          `Brew er shesh er ongsho theke tita ashe. Gurgle shuru hotei namao, ar shathe shathe bottom thanda koro.${G[1] ? " " + G[1] + ", guro ektu mota hobe." : ""}${ro === "dark" || ro === "mdark" ? " Dark roast hole \"Mild\" strength o kaje dibe." : ""}`),
      fix: S.strength === "kora" ? ["strength","normal",L("Switch to Normal strength","Normal strength e bodlao")] : null };
    case "sour": return { t:L("Grind a little finer and use hotter water.","Ektu mihi grind koro, pani aro gorom koro."),
      d:L(`Sour, thin coffee hasn't extracted enough. ${F[0] ? F[0] + " and make" : "Make"} sure the water is properly hot.${ro === "light" ? " Light roasts need a full boil." : ""}`,
          `Tok, patla coffee mane coffee theke flavor kom ber hoyeche. ${F[1] ? F[1] + ", ar p" : "P"}ani bhalo kore gorom koro.${ro === "light" ? " Light roast e puro futano pani lage." : ""}`) };
    case "weak": return r.instant
      ? { t:L("Use more instant coffee.","Instant coffee beshi dao."), d:L("Add an extra spoon of instant coffee to the cream, and whip it until it's really thick.","Cream e ar ek chamuch instant coffee dao, ar ekdom ghono na howa porjonto whip koro.") }
      : { t:L("Make it stronger.","Aro kora koro."), d:L("Fill the basket right to the top (level, not pressed). If it's still weak, choose Strong.","Basket ekdom upor porjonto bhoro (level, chap dio na). Tao halka hole Strong bachai koro."),
          fix: S.strength !== "kora" ? ["strength", S.strength === "halka" ? "normal" : "kora", S.strength === "halka" ? L("Switch to Normal strength","Normal strength e bodlao") : L("Switch to Strong strength","Strong strength e bodlao")] : null };
    case "burnt": return r.italian
      ? { t:L("Lower the heat.","Anch komao."), d:L("Keep the flame low, so it never reaches past the bottom of the pot, and leave the lid open so you can catch the first gurgle.","Anch kom rakho, jate agun pot er niche theke baire na ashe, ar dhakna khola rakho jate prothom gurgle dhorte paro.") }
      : { t:L("Lower the heat.","Anch komao."),
      d:L("A burnt taste means the pot sat on high heat too long. Start with hot water from the kettle, use low to medium-low heat, and leave the lid open so you can catch it early.",
          "Pora swad mane pot beshi khon beshi anche chhilo. Gorom pani diye shuru koro, low ba medium-low anch dao, ar dhakna khola rakho jate age dhorte paro.") };
    case "foam": return r.instant
      ? { t:L("Whip longer.","Aro beshi whip koro."), d:L("Keep whipping on FAST until it holds its shape on an upside-down spoon. Equal parts coffee, sugar and hot water matter.","FAST speed e whip koro, jotokkhon na chamuch ulte dhorleo pore na jay. Coffee, chini ar gorom pani shoman shoman howa dorkar.") }
      : { t:L("Better foam: right milk, right heat.","Bhalo foam: thik dudh, thik gorom."),
          d:L("Use full-cream milk, heat it to about 65°C (not boiling), and don't fill the pitcher past the mark. Hold the frother near the surface at first to pull in air.",
              "Full cream dudh nao, ~65°C porjonto gorom koro (futabe na), ar pitcher er dag er beshi bhorbe na. Prothome frother dudher uporer dike rakho jate bataash dhoke.") };
    case "sweet": return { t:L("Use less sugar next time.","Porer bar chini kom dao."), d:L("You can always add sugar at the table.","Lagle table e boshe chini mishano jay."),
      fix: SWEET[S.sweet] > 0 ? ["sweet", SWEETS[SWEET[S.sweet] - 1], L("Use less sugar next time","Porer bar chini kom")] : null };
    case "icy": return { t:L("Chill the coffee and blend longer.","Coffee bhalo kore thanda koro, beshi khon blend koro."),
      d:L("Watery means the coffee was still warm and melted the ice. Crunchy bits mean it needed more time on high. Best trick: freeze leftover coffee in an ice tray and use those cubes instead of plain ice.",
          "Patla mane coffee gorom chhilo, borof gole geche. Borof er tukro thakle high e aro chalate hoto. Shobcheye bhalo upay: baki coffee ice tray te jomiye, shadharon borof er bodole oi cube dao.") };
    case "plain": return { t:L("Add a little more sugar.","Ektu beshi chini dao."), d:L("Stir it in while the coffee is hot, so it dissolves.","Coffee gorom thaktei gholao, tahole mishe jabe."),
      fix: SWEET[S.sweet] < 3 ? ["sweet", SWEETS[SWEET[S.sweet] + 1], L("Use more sugar next time","Porer bar chini beshi")] : null };
  }
}

/** The "Anything off?" chips for this drink. */
export const issuesFor = (r: Recipe): { id: IssueId; label: string }[] =>
  (Object.keys(ISSUES) as IssueId[]).filter(id => ISSUES[id][1](r)).map(id => ({ id, label: ISSUES[id][0] }));
