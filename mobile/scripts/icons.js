/**
 * Draws the flat icon files from src/brand/art.ts: the Android themed icon and the Android notification icon.
 *   node scripts/icons.js
 * First it writes the SVG sources to assets/brand, then it renders those files to PNG with Playwright.
 * Playwright is not a dependency of the app: install it anywhere Node can find it, or set PLAYWRIGHT to its path.
 * The app icon, the splash pictures and the favicon are photographs of the same pot: assets/brand/bake/bake.sh makes them.
 * Do not edit the SVG or PNG files by hand.
 */
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");
const { chromium } = require(process.env.PLAYWRIGHT || "playwright");

const root = path.join(__dirname, "..");
const assets = path.join(root, "assets");

async function main() {
  const { markMono } = await import(pathToFileURL(path.join(root, "src/brand/art.ts")).href);
  const mark = `<path fill="#FFFFFF" fill-rule="evenodd" d="${markMono}"/>`;
  const svg = (body, box) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">\n  ${body}\n</svg>\n`;

  /** name: [svg, png, width] */
  const files = {
    // Android may crop to a circle 66 of 108 wide, a radius of 313 here. The pot sits in the middle of that circle by its
    // own outer circle (504 538, radius 439), which is also where the photographed pot stands.
    "android-monochrome": [svg(`<g transform="translate(512 512) scale(.70) translate(-504.5 -538.3)">${mark}</g>`, "0 0 1024 1024"), "android-icon-monochrome.png", 432],
    // 24 points at 4x, with the point of air on every side that Android asks for.
    notification: [svg(mark, "68 71 874 874"), "notification-icon.png", 96],
  };

  fs.mkdirSync(path.join(assets, "brand"), { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const [name, [source, png, width]] of Object.entries(files)) {
    fs.writeFileSync(path.join(assets, "brand", `${name}.svg`), source);
    await page.setViewportSize({ width, height: width });
    await page.setContent(`<style>body{margin:0}svg{display:block;width:${width}px;height:${width}px}</style>${source}`);
    await page.screenshot({ path: path.join(assets, png), omitBackground: true });
    console.log(`${png} ${width}x${width}`);
  }
  await browser.close();
}

main().catch((e) => { console.error(e); process.exit(1); });
