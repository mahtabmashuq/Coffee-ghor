import type { kitchenDay } from "../theme/kitchen.ts";

/** The colours a look brings. tests/contrast.test.mjs holds the pairs to WCAG. Solid colours are six digit hex, so they can be measured. */
export type LookColours = {
  /** The page, and the colour every picture ends in at its foot. */
  bg: string;
  /** Sheets, the reward card, the tab bar on Android. The only things that lie on the page. */
  surface: string;
  ink: string;
  muted: string;
  /** Words that are there to be chosen: Cold and Frappes while Hot is open. Large type only. */
  dim: string;
  /** Words on something that is switched off. */
  off: string;
  line: string;
  /** The thin line between rows. */
  hair: string;
  /** What to press. A button is painted from `primaryTop` to `primaryLow`; `primary` is the middle. */
  primary: string; primaryTop: string; primaryLow: string; onPrimary: string;
  /** Quiet controls on the page, and the track of a choice. */
  soft: string;
  /** The same on the warm sweep at the foot of a page. See-through. */
  softOver: string;
  /** The chosen one of several. */
  chosen: string; chosenTop: string; onChosen: string;
  /** XP, a switch that is on, the words that must not be missed. Safe as text on the page. */
  accent: string;
  /** A switch that is off, and its knob. */
  offFill: string; offKnob: string;
  onKnob: string;
  /** Edges that have to be seen: an empty star, an empty tick box, a switch that is off. 3 to 1 on the page. */
  rimOff: string;
  /** A star that is given. Drawn from `rewardTop` to `reward`. */
  reward: string; rewardTop: string; onReward: string; starOff: string;
  /** The line that fills: its empty part, where the light starts, and its bright end. */
  rimTrack: string; barLow: string; barHigh: string;
  ok: string; warn: string; bad: string; okSoft: string; badSoft: string;
  /** What a finger leaves on a button, the shade behind a card, the shadow under something that floats. */
  pressed: string; scrim: string; lift: string;
  /** Words and round controls on a picture, whichever look: cream on a dark veil. */
  onArt: string; onArtQuiet: string; veil: string;
  /** The lit door in the mark. */
  lit: string;
};

export type Palette = LookColours & { [K in keyof typeof kitchenDay]: string };

/** Everything that makes one look. Adding a third is a file like studio.ts, a line in looks.ts and a folder in assets/art. */
export type Look = {
  name: string;
  /** One line under the name, in the picker. */
  note: string;
  /** What the phone's own parts wear: status bar, keyboard, alerts, sheets, native bars. */
  scheme: "light" | "dark";
  palette: Palette;
  /** For Increase Contrast. */
  strong: Palette;
  /** The iPhone's glass bar turns light or dark by what is behind it, whatever the look. `fill` and `spot` are for the browser, which has no glass. */
  bar: Record<"light" | "dark", { quiet: string; chosen: string; fill: string; spot: string }>;
  /** On Home, the big name stands on the picture above the cup, or on the page below it. */
  words: "above" | "below";
  /** The drinks: cut out and standing on a dark shelf, or each in a lit arch. */
  shelf: "standing" | "arch";
  /** What a row in a list has: a small photograph with a line under it, or light at its end while it is on. */
  rows: "photo" | "light";
  /** A warm sweep of colour behind the buttons at the foot of a page. */
  foot: boolean;
  /** On Finish, the words stand on the page under the picture, or in the middle of the cup. */
  finish: "under" | "inside";
};
