import { looks } from "../look/looks.ts";
import type { Palette } from "../look/types.ts";

export type { Palette };

/** By the phone's scheme, for code outside React and for the drawings. In a component use usePalette(). */
export const palettes: Record<"light" | "dark", Palette> = { light: looks.studio.palette, dark: looks.ember.palette };

export const fonts = {
  display: "YoungSerif_400Regular",
  /** Only for ঘর in the wordmark: Young Serif has no Bangla letters. */
  bangla: "AnekBangla_800ExtraBold",
  text: "AtkinsonHyperlegibleNext_400Regular",
  semi: "AtkinsonHyperlegibleNext_600SemiBold",
  bold: "AtkinsonHyperlegibleNext_700Bold",
} as const;

/**
 * Type roles. Young Serif does the talking at 3 to 6 times the size of the words, and nothing in between.
 * iPhone cuts the top off a 5 in Young Serif when a line is under 1.19 times the size. Sizes are points at the default text size;
 * everything scales with the phone's setting. For a name or a time that has to fill its width use <Display> or <Figure>.
 */
export const type = {
  /** A page's name, and the app's own on the first screen. */
  hero: { fontFamily: fonts.display, fontSize: 50, lineHeight: 60, letterSpacing: -1 },
  /** XP, and the timer where it is not the point of the page. */
  figure: { fontFamily: fonts.display, fontSize: 52, lineHeight: 62, letterSpacing: -1 },
  title: { fontFamily: fonts.display, fontSize: 28, lineHeight: 36, letterSpacing: -0.2 },
  section: { fontFamily: fonts.display, fontSize: 23, lineHeight: 30 },
  /** A number to read across the kitchen counter: 28 g. */
  amount: { fontFamily: fonts.display, fontSize: 32, lineHeight: 39 },
  /** What to do now, read at arm's length. */
  step: { fontFamily: fonts.text, fontSize: 19.5, lineHeight: 27.5 },
  button: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 24 },
  /** The name of a row in a list. */
  row: { fontFamily: fonts.semi, fontSize: 18.5, lineHeight: 24 },
  body: { fontFamily: fonts.text, fontSize: 17, lineHeight: 24 },
  strong: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 24 },
  small: { fontFamily: fonts.text, fontSize: 15, lineHeight: 20 },
  smallStrong: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 20 },
} as const;
export type TypeRole = keyof typeof type;

export const space = { hair: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 36, xxxl: 56 } as const;
export const size = { button: 60, touch: 48, row: 68, icon: 24, gutter: 20, bar: 6, photo: 56, maxWidth: 640 } as const;
/** Milliseconds. The curve and the springs are in motion.ts. `dissolve` is one picture turning into another. `finish` is the XP line: wait for the picture, count up, rest while it is bright. */
export const motion = { press: 90, change: 260, arrive: 420, moment: 700, dissolve: 520, finish: { wait: 500, count: 900, rest: 1200 } } as const;
