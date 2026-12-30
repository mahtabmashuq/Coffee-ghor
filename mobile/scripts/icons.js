/**
 * Draws every icon file from one drawing: src/brand/art.ts and the colours in src/theme/tokens.ts.
 *   node scripts/icons.js
 * First it writes the SVG sources to assets/brand, then it renders those files to PNG with Playwright.
 * Playwright is not a dependency of the app: install it anywhere Node can find it, or set PLAYWRIGHT to its path.
 * Do not edit the SVG or PNG files by hand. Change art.ts and run this again.
 */
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");
const { chromium } = require(process.env.PLAYWRIGHT || "playwright");

const root = path.join(__dirname, "..");
const assets = path.join(root, "assets");
const load = (f) => import(pathToFileURL(path.join(root, f)).href);

const svg = (body, { size = 1024, box = `0 0 ${size} ${size}` } = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="${size}" height="${size}">\n${body}\n</svg>\n`;
const fills = (shapes, colours) => shapes.map((s) => `  <path fill="${colours[s.fill]}" d="${s.d}"/>`).join("\n");
const square = (colour, rx = 0) => `  <rect width="1024" height="1024"${rx ? ` rx="${rx}"` : ""} fill="${colour}"/>`;

async function main() {
  const { markFull, markSmall, markMono, steam, FIT } = await load("src/brand/art.ts");
  const { palettes } = await load("src/theme/tokens.ts");
  const { light, dark } = palettes;

  const mono = (colour) => `  <path fill="${colour}" fill-rule="evenodd" d="${markMono}"/>`;
  const steamLine = (colour) => `  <path d="${steam.d}" fill="none" stroke="${colour}" stroke-width="${steam.width}" stroke-linecap="round"/>`;
  // Android may crop to a circle 66 of 108 wide (radius 313 here). This turns the pot about the middle of its own outer
  // circle, not the middle the eye sees, so tip, handle and foot all stay inside it at the largest size that fits.
  const safe = (body) => `  <g transform="translate(512 512) scale(.688) translate(-493 -525)">\n${body}\n  </g>`;
  // iOS colours a tinted icon by its brightness and paints anything transparent white, so this one is grey on black.
  const grey = { markRim: "#A9A9A9", markShade: "#7A7A7A", enamel: "#FFFFFF", enamelShade: "#D0D0D0", door: "#5C5C5C" };
  const line = 'fill="#000" fill-rule="evenodd"';

  /** name: [svg, [[png, width], ...], opaque] */
  const files = {
    mark: [svg(fills(markFull, light), { box: FIT.pot })],
    "mark-dark": [svg(fills(markFull, dark), { box: FIT.pot })],
    "mark-small": [svg(fills(markSmall, light), { box: FIT.pot })],
    "mark-mono": [svg(mono(light.ink), { box: FIT.pot })],
    icon: [svg(`${square(light.tile)}\n${fills(markFull, light)}`), [["icon.png", 1024]], true],
    "icon-dark": [svg(fills(markFull, dark)), [["icon-dark.png", 1024]]],
    "icon-tinted": [svg(`${square("#000000")}\n${fills(markFull, grey)}`), [["icon-tinted.png", 1024]], true],
    "android-foreground": [svg(safe(fills(markFull, light))), [["android-icon-foreground.png", 1024]]],
    "android-monochrome": [svg(safe(mono("#FFFFFF"))), [["android-icon-monochrome.png", 1024]]],
    splash: [svg(`${fills(markFull, light)}\n${steamLine(light.tile)}`, { box: "-54 -140 1118 1118" }), [["splash-icon.png", 1024]]],
    "splash-dark": [svg(`${fills(markFull, dark)}\n${steamLine(dark.tile)}`, { box: "-54 -140 1118 1118" }), [["splash-icon-dark.png", 1024]]],
    favicon: [svg(`${square(light.tile, 220)}\n${fills(markSmall, light)}`), [["favicon.png", 48]]],
    notification: [svg(mono("#FFFFFF"), { box: "70 73 870 870" }), [["notification-icon.png", 96]]],
    // Tab bar icons: black shapes that the system tints, solid where the pot is blue and open where it is white.
    "tab-make": [svg(mono("#000000"), { box: "70 73 870 870" }), tabs("make")],
    "tab-pantry": [svg(`  <path ${line} d="M6.5 2h11A1.5 1.5 0 0 1 19 3.5V5.5A1.5 1.5 0 0 1 17.5 7h-11A1.5 1.5 0 0 1 5 5.5V3.5A1.5 1.5 0 0 1 6.5 2ZM6 7H18C19.8 8 20.5 9.4 20.5 11V19A3 3 0 0 1 17.5 22H6.5A3 3 0 0 1 3.5 19V11C3.5 9.4 4.2 8 6 7ZM6.7 9C6 9.6 5.7 10.3 5.7 11V13H18.3V11C18.3 10.3 18 9.6 17.3 9Z"/>`, { size: 24 }), tabs("pantry")],
    "tab-learn": [svg(`  <path ${line} d="M1.5 4.3C5.3 3.1 9 3.4 12 5.2C15 3.4 18.7 3.1 22.5 4.3V20.2C18.7 19.2 15 19.6 12 21.4C9 19.6 5.3 19.2 1.5 20.2ZM3.8 6V17.5C6.4 17.2 8.8 17.4 10.9 18.3V7.1C8.8 6 6.4 5.6 3.8 6ZM20.2 6C17.6 5.6 15.2 6 13.1 7.1V18.3C15.2 17.4 17.6 17.2 20.2 17.5Z"/>`, { size: 24 }), tabs("learn")],
  };

  fs.mkdirSync(path.join(assets, "brand"), { recursive: true });
  fs.mkdirSync(path.join(assets, "tabs"), { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const [name, [source, pngs = [], opaque = false]] of Object.entries(files)) {
    const file = path.join(assets, "brand", `${name}.svg`);
    fs.writeFileSync(file, source);
    const drawing = fs.readFileSync(file, "utf8");
    for (const [png, width] of pngs) {
      await page.setViewportSize({ width, height: width });
      await page.setContent(`<style>body{margin:0}svg{display:block;width:${width}px;height:${width}px}</style>${drawing}`);
      await page.screenshot({ path: path.join(assets, png), omitBackground: !opaque });
      console.log(`${png} ${width}x${width}`);
    }
  }
  await browser.close();
}

function tabs(name) {
  return [["", 1], ["@2x", 2], ["@3x", 3]].map(([suffix, k]) => [`tabs/${name}${suffix}.png`, 24 * k]);
}

main().catch((e) => { console.error(e); process.exit(1); });
