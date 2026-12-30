/** The coffee look. mobile/DESIGN.md explains each one; tests/contrast.test.mjs holds them to WCAG. */
export type Palette = { [K in keyof typeof light]: string };

const light = {
  // Interface: the web app's own colours, so both feel like one product
  bg: "#F4E9DD", surface: "#FEFBF7", ink: "#2B1B13", muted: "#6C594F", line: "#E4D8CD",
  /** The thin line between rows. */
  hair: "#CBB9AA",
  /** Text on something that is switched off. The same as `muted`, and stays pale when Increase Contrast darkens that. */
  off: "#6C594F",
  primary: "#6A3820", onPrimary: "#FEFBF7", soft: "#EEDFCE",
  // The chosen one of several: this fill, a 2pt `primary` ring and bold words. Solid `primary` is for what to press, progress and switches
  chosen: "#FEFBF7", onChosen: "#6A3820",
  reward: "#F0AE2E", onReward: "#2B1B13", ok: "#2C6D3E", warn: "#894C06", bad: "#AC3031",
  okSoft: "#E4EBDD", badSoft: "#F6E0DA",
  // What a finger leaves on a solid button, the shade behind a card, and the shadow under something that floats
  pressed: "rgba(20, 8, 2, 0.14)", scrim: "rgba(43, 27, 19, 0.52)", lift: "rgba(43, 27, 19, 0.22)",
  // The enamel rim: on a plate `rimTrack` fills with `primary`, on a mug it is `mugRimNew`, `mugRim`, then `reward`
  rimTrack: "#A68D7A", rimOff: "#8F7461", mugRim: "#6A3820", mugRimNew: "#9F846C",
  // The kitchen: latte wall, walnut counter, aluminium pot
  wall: "#E6CFB3", wallLow: "#DABD9B", counter: "#93603D", counterEdge: "#74482B", onCounter: "#FFFFFF",
  hob: "#2B1D16", handle: "#2B1D16", metal: "#E6E7E8", metalMid: "#C8CBCE", metal2: "#9FA4A9",
  water: "#8CC3D9", ice: "#E6F2F6", flame: "#F28A1F", flameBase: "#3C6BF0",
  enamel: "#FEFBF7", enamelShade: "#CBB299", steam: "#FEFBF7", glass: "#F1E8DC",
  // The mark: a coffee house at night, with the light on
  tile: "#3B2418", markRim: "#6A3820", markShade: "#4C2615", door: "#F0AE2E",
  // Real drinks: the same by day and night
  coffee: "#3E2317", crema: "#B87A3B", coffeeMilk: "#B98A5E", milk: "#F3E7D4", foam: "#FFF7EA", choc: "#5B2E1D",
};

const dark: Palette = {
  bg: "#17100C", surface: "#2A1E17", ink: "#EFE6DD", muted: "#B1A195", line: "#46372D",
  hair: "#55463C", off: "#B1A195",
  primary: "#D59D70", onPrimary: "#17100C", soft: "#3D2E25",
  chosen: "#48362B", onChosen: "#EFE6DD",
  reward: "#E9B452", onReward: "#2B1B13", ok: "#69BA7C", warn: "#E5A059", bad: "#E97871",
  okSoft: "#22301F", badSoft: "#3D1F1B",
  pressed: "rgba(255, 251, 247, 0.14)", scrim: "rgba(10, 6, 4, 0.66)", lift: "rgba(0, 0, 0, 0.5)",
  rimTrack: "#5E4C41", rimOff: "#8B7566", mugRim: "#B0754D", mugRimNew: "#72635B",
  wall: "#3A2A20", wallLow: "#302219", counter: "#6E4329", counterEdge: "#4C2C1A", onCounter: "#FFFFFF",
  hob: "#A5968A", handle: "#A5968A", metal: "#C6C8CB", metalMid: "#A3A7AB", metal2: "#7F8489",
  water: "#6AAAC4", ice: "#CFE2E9", flame: "#FFA23A", flameBase: "#6C90FF",
  enamel: "#FBF5EC", enamelShade: "#C3AB93", steam: "#B1A195", glass: "#59483C",
  tile: "#3B2418", markRim: "#D59D70", markShade: "#B57C4E", door: "#F0AE2E",
  coffee: "#3E2317", crema: "#B87A3B", coffeeMilk: "#B98A5E", milk: "#F3E7D4", foam: "#FFF7EA", choc: "#5B2E1D",
};

export const palettes = { light, dark };

/** With Increase Contrast on: quiet words as dark as the rest, and edges you can see. */
const strong = (p: Palette): Palette => ({ ...p, muted: p.ink, line: p.muted, hair: p.muted, soft: p.line });
export const strongPalettes = { light: strong(light), dark: strong(dark) };

export const fonts = {
  display: "YoungSerif_400Regular",
  /** Only for ঘর in the wordmark: Young Serif has no Bangla letters. */
  bangla: "AnekBangla_800ExtraBold",
  text: "AtkinsonHyperlegibleNext_400Regular",
  semi: "AtkinsonHyperlegibleNext_600SemiBold",
  bold: "AtkinsonHyperlegibleNext_700Bold",
} as const;

/** Type roles. iPhone cuts the top off a 5 in Young Serif when a line is under 1.19 times the size. Sizes are points at the default text size; everything scales with the phone's setting. */
export const type = {
  /** The app's own name, on the first screen. */
  hero: { fontFamily: fonts.display, fontSize: 52, lineHeight: 62 },
  /** The timer and XP. */
  figure: { fontFamily: fonts.display, fontSize: 52, lineHeight: 62 },
  title: { fontFamily: fonts.display, fontSize: 27, lineHeight: 35 },
  section: { fontFamily: fonts.display, fontSize: 21, lineHeight: 28 },
  step: { fontFamily: fonts.text, fontSize: 21, lineHeight: 30 },
  button: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 24 },
  body: { fontFamily: fonts.text, fontSize: 17, lineHeight: 24 },
  strong: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 24 },
  small: { fontFamily: fonts.text, fontSize: 15, lineHeight: 20 },
  smallStrong: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 20 },
} as const;
export type TypeRole = keyof typeof type;

export const space = { hair: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 36 } as const;
export const size = { button: 60, touch: 48, row: 56, icon: 24, gutter: 16, rim: 6, maxWidth: 640 } as const;
/** Milliseconds. The curve and the springs are in motion.ts. `finish` is the XP plate: wait for the pour, count up, rest in gold. */
export const motion = { press: 90, change: 260, arrive: 420, moment: 700, finish: { wait: 500, count: 900, rest: 1200 } } as const;
