/** Moka house tokens. mobile/DESIGN.md explains each one; tests/contrast.test.mjs holds them to WCAG. */
export type Palette = { [K in keyof typeof light]: string };

const light = {
  // Interface
  bg: "#D9EBDD", surface: "#FBFDFE", ink: "#16203A", muted: "#46526B", line: "#A8C8B2",
  primary: "#1D3FA6", onPrimary: "#FFFFFF", soft: "#C4DFCC",
  reward: "#F4B223", onReward: "#16203A", ok: "#14603A", warn: "#7F4300", bad: "#AE231B",
  // The enamel rim: filled part is `primary` on a plate, `mugRim` on a mug
  rimOff: "#7F90AB", mugRim: "#1D3FA6", mugRimNew: "#8E9DB8",
  // The kitchen
  wall: "#A6D2B6", wallLow: "#8FC2A2", counter: "#B4432F", counterEdge: "#8A3021", onCounter: "#FFFFFF",
  hob: "#1B2333", handle: "#1B2333", metal: "#E3E9F0", metalMid: "#C5CFDB", metal2: "#9FADBF",
  water: "#7FC4E3", ice: "#E4F4FB", flame: "#F28A1F", flameBase: "#3C6BF0",
  enamel: "#FBFDFE", enamelShade: "#AFC1DC", steam: "#FBFDFE", glass: "#DCEFF3",
  // The mark
  tile: "#8FCBA9", markRim: "#1D3FA6", markShade: "#142C78", door: "#B4432F",
  // Real drinks: the same by day and night
  coffee: "#3E2317", crema: "#B87A3B", coffeeMilk: "#B98A5E", milk: "#F3E7D4", foam: "#FFF7EA", choc: "#5B2E1D",
};

const dark: Palette = {
  bg: "#0E211C", surface: "#17302A", ink: "#EEF6F0", muted: "#A9C2B5", line: "#33544A",
  primary: "#A3B6FF", onPrimary: "#0F1A3D", soft: "#234239",
  reward: "#F6C24A", onReward: "#16203A", ok: "#7FD6A3", warn: "#F3B661", bad: "#FF9D90",
  rimOff: "#6C86A0", mugRim: "#6F8BFF", mugRimNew: "#93A7BF",
  wall: "#1D4238", wallLow: "#173A30", counter: "#7E3425", counterEdge: "#5B2419", onCounter: "#FFFFFF",
  hob: "#8FA3AE", handle: "#8FA3AE", metal: "#C2CDD9", metalMid: "#9FADBE", metal2: "#7C8CA0",
  water: "#5FAFD3", ice: "#C9E4EE", flame: "#FFA23A", flameBase: "#6C90FF",
  enamel: "#FBFDFE", enamelShade: "#AFC1DC", steam: "#A9C2B5", glass: "#3A6158",
  tile: "#8FCBA9", markRim: "#6F8BFF", markShade: "#4C66D6", door: "#B4432F",
  coffee: "#3E2317", crema: "#B87A3B", coffeeMilk: "#B98A5E", milk: "#F3E7D4", foam: "#FFF7EA", choc: "#5B2E1D",
};

export const palettes = { light, dark };

export const fonts = {
  display: "AnekBangla_800ExtraBold",
  text: "AtkinsonHyperlegibleNext_400Regular",
  semi: "AtkinsonHyperlegibleNext_600SemiBold",
  bold: "AtkinsonHyperlegibleNext_700Bold",
} as const;

/** Type roles. Sizes are points at the default text size; everything scales with the phone's setting. */
export const type = {
  timer: { fontFamily: fonts.display, fontSize: 52, lineHeight: 58 },
  xp: { fontFamily: fonts.display, fontSize: 52, lineHeight: 60 },
  title: { fontFamily: fonts.display, fontSize: 30, lineHeight: 36 },
  plate: { fontFamily: fonts.display, fontSize: 26, lineHeight: 32 },
  section: { fontFamily: fonts.display, fontSize: 22, lineHeight: 28 },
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
