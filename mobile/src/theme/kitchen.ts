/**
 * The paint of the drawn kitchen, the old mark and the badges. Real things, so they do not follow the look.
 * When src/scenes and src/drinks are gone, only the badge colours are still needed: see `enamelPaint`.
 */
export const enamelPaint = {
  wall: "#E6CFB3", enamel: "#FEFBF7", enamelShade: "#CBB299", markRim: "#6A3820", markShade: "#4C2615",
  counterEdge: "#74482B", flame: "#F28A1F", steam: "#FEFBF7", door: "#F0AE2E", crema: "#B87A3B", tile: "#3B2418",
};

const drinks = { coffee: "#3E2317", crema: "#B87A3B", coffeeMilk: "#B98A5E", milk: "#F3E7D4", foam: "#FFF7EA", choc: "#5B2E1D" };

export const kitchenDay = {
  ...enamelPaint, ...drinks,
  wallLow: "#DABD9B", counter: "#93603D", onCounter: "#FFFFFF",
  hob: "#2B1D16", handle: "#2B1D16", metal: "#E6E7E8", metalMid: "#C8CBCE", metal2: "#9FA4A9",
  water: "#8CC3D9", ice: "#E6F2F6", flameBase: "#3C6BF0", glass: "#F1E8DC", mugRim: "#6A3820", mugRimNew: "#9F846C",
};

export const kitchenNight: typeof kitchenDay = {
  ...enamelPaint, ...drinks,
  wall: "#3A2A20", wallLow: "#302219", counter: "#6E4329", counterEdge: "#4C2C1A", onCounter: "#FFFFFF",
  hob: "#A5968A", handle: "#A5968A", metal: "#C6C8CB", metalMid: "#A3A7AB", metal2: "#7F8489",
  water: "#6AAAC4", ice: "#CFE2E9", flame: "#FFA23A", flameBase: "#6C90FF",
  enamel: "#FBF5EC", enamelShade: "#C3AB93", steam: "#B1A195", glass: "#59483C",
  markRim: "#D59D70", markShade: "#B57C4E", mugRim: "#B0754D", mugRimNew: "#72635B",
};
