/** The coffee look. mobile/DESIGN.md explains each one; tests/contrast.test.mjs holds them to WCAG. */
export type Palette = { [K in keyof typeof light]: string };

const light = {
  // Interface: the web app's own colours, so both feel like one product
  bg: "#F9F2EB", surface: "#FEFBF7", ink: "#2B1B13", muted: "#6C594F", line: "#E4D8CD",
  primary: "#6A3820", onPrimary: "#FEFBF7", soft: "#F2E6D9",
  reward: "#F0AE2E", onReward: "#2B1B13", ok: "#2C6D3E", warn: "#894C06", bad: "#AC3031",
  // The enamel rim: filled part is `primary` on a plate, `mugRim` on a mug
  rimOff: "#A08774", mugRim: "#6A3820", mugRimNew: "#B7A08A",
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
  bg: "#17100C", surface: "#221813", ink: "#EFE6DD", muted: "#B1A195", line: "#392E27",
  primary: "#D59D70", onPrimary: "#17100C", soft: "#2F231D",
  reward: "#E9B452", onReward: "#2B1B13", ok: "#69BA7C", warn: "#E5A059", bad: "#E97871",
  rimOff: "#836E60", mugRim: "#D59D70", mugRimNew: "#9C8878",
  wall: "#3A2A20", wallLow: "#302219", counter: "#6E4329", counterEdge: "#4C2C1A", onCounter: "#FFFFFF",
  hob: "#A39488", handle: "#A39488", metal: "#C6C8CB", metalMid: "#A3A7AB", metal2: "#7F8489",
  water: "#6AAAC4", ice: "#CFE2E9", flame: "#FFA23A", flameBase: "#6C90FF",
  enamel: "#FBF5EC", enamelShade: "#C3AB93", steam: "#B1A195", glass: "#59483C",
  tile: "#3B2418", markRim: "#D59D70", markShade: "#B57C4E", door: "#F0AE2E",
  coffee: "#3E2317", crema: "#B87A3B", coffeeMilk: "#B98A5E", milk: "#F3E7D4", foam: "#FFF7EA", choc: "#5B2E1D",
};

export const palettes = { light, dark };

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
  timer: { fontFamily: fonts.display, fontSize: 52, lineHeight: 62 },
  xp: { fontFamily: fonts.display, fontSize: 52, lineHeight: 62 },
  title: { fontFamily: fonts.display, fontSize: 27, lineHeight: 35 },
  plate: { fontFamily: fonts.display, fontSize: 25, lineHeight: 32 },
  section: { fontFamily: fonts.display, fontSize: 21, lineHeight: 28 },
  step: { fontFamily: fonts.text, fontSize: 21, lineHeight: 30 },
  button: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 24 },
  body: { fontFamily: fonts.text, fontSize: 17, lineHeight: 24 },
  strong: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 24 },
  small: { fontFamily: fonts.text, fontSize: 15, lineHeight: 20 },
  smallStrong: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 20 },
} as const;
export type TypeRole = keyof typeof type;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 36 } as const;
export const radius = { plate: 18, control: 12, group: 12, tag: 6 } as const;
export const size = { button: 60, touch: 48, gutter: 16, rim: 6, maxWidth: 640 } as const;
/** Milliseconds. Arrivals ease out on cubic-bezier(.22, 1, .36, 1); nothing bounces. */
export const motion = { press: 120, change: 260, arrive: 420, moment: 700 } as const;
