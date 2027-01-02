/**
 * Whole flows through the real app, in Chromium. Needs Playwright, which is not a dependency of the app.
 *
 *   npx expo export --platform web --output-dir <folder>
 *   node tests/e2e/flows.js <folder> [only this flow] [--shots <folder>]
 *
 * Screens ignore a second move within 0.45 s, because it is the end of a double tap. So a flow waits a moment, as a person would.
 * It covers everything except what only a phone has: alerts, haptics, sound, the back button and native sheets.
 */
const { chromium } = require("playwright");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");

const args = process.argv.slice(2);
const at = args.indexOf("--shots"), SHOTS = at < 0 ? null : args.splice(at, 2)[1];
const [folder, only] = args;
if (!folder || !fs.existsSync(path.join(folder, "index.html"))) { console.error("Usage: node tests/e2e/flows.js <web export folder> [flow] [--shots <folder>]"); process.exit(2); }
const REPO = path.resolve(__dirname, "../../..");
const AT_ONCE = Number(process.env.AT_ONCE ?? 6);

/* ---------- The app on /, the web app on /web/ ---------- */
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".ttf": "font/ttf", ".woff2": "font/woff2", ".png": "image/png", ".svg": "image/svg+xml", ".wav": "audio/wav", ".json": "application/json" };
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, "http://x").pathname), web = url.startsWith("/web/");
  const root = path.resolve(web ? REPO : folder);
  let file = path.join(root, web ? url.slice(5) || "index.html" : url);
  const real = file.startsWith(root) && fs.existsSync(file) && fs.statSync(file).isFile();
  if (!real) {
    if (path.extname(url) && url !== "/index.html") { res.writeHead(404).end(); return; }
    file = path.join(root, "index.html");
  }
  res.setHeader("content-type", TYPES[path.extname(file)] ?? "application/octet-stream");
  fs.createReadStream(file).pipe(res);
});
let base = "", browser;

/* ---------- Saves to start from ---------- */
const IDS = ["moka", "italian", "americano", "cappuccino", "latte", "flatwhite", "mocha", "doodh", "icedlatte", "icedmocha", "dalgona", "fbutterscotch", "fdarkchoc", "fcookies"];
const FULL = Object.fromEntries(["beans", "ground", "instant", "milk", "sugar", "cocoa", "ice", "condensed", "cinnamon", "vanilla", "butterscotch", "cookies", "cream", "kettle", "scale", "thermo", "flask", "blender"].map((k) => [k, true]));
const kitchen = (more = {}) => ({ setupDone: true, appWelcomed: true, seenLearn: true, inv: FULL, people: 2, ...more });
const cooking = (drink, step, more) => kitchen({ view: "cook", drink, step, ...more });
const DAY = 86400000;
/** The step with the 5 minute brew timer in a cappuccino with a full kitchen. */
const BREW = 5;

function check(ok, words) { if (!ok) throw new Error(words); }
const same = (a, b, words) => check(JSON.stringify(a) === JSON.stringify(b), `${words}: got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);

/** Opens the app. `save` is the stored state (an object, or a raw string), null for a first run. */
async function open(save, url = "/", { width = 390, height = 844, dark = false, still = false, timer, text, clock = false } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme: dark ? "dark" : "light", reducedMotion: still ? "reduce" : "no-preference", hasTouch: true });
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: base });
  await context.addInitScript(([s, t, big]) => {
    if (sessionStorage.seeded) return;
    sessionStorage.seeded = "1";
    if (s !== null) localStorage.setItem("coffee-ghor-v1", s);
    if (t) localStorage.setItem("coffee-ghor-timer", JSON.stringify({ alertId: null, ...t, endAt: Date.now() + t.left * 1000 }));
    if (big) localStorage.setItem("coffee-ghor-text-scale", big);
  }, [save === null || typeof save === "string" ? save : JSON.stringify(save), timer, text]);
  context.setDefaultTimeout(8000);
  const page = await context.newPage();
  if (clock) await page.clock.install();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });

  const button = (name) => page.getByRole("button", { name }).last();
  const app = {
    page, context, errors, button,
    tap: async (name, role = "button") => { await page.getByRole(role, { name }).last().click(); },
    /** Two taps as fast as a finger can, wherever the second one lands. */
    twice: async (name) => {
      const box = await button(name).boundingBox(), x = box.x + box.width / 2, y = box.y + box.height / 2;
      await page.mouse.click(x, y); await page.waitForTimeout(70); await page.mouse.click(x, y);
    },
    sees: (words) => page.getByText(words).or(page.getByLabel(words)).locator("visible=true").first().waitFor({ timeout: 6000 }),
    path: () => new URL(page.url()).pathname,
    arrives: (where) => page.waitForURL((u) => (typeof where === "string" ? u.pathname === where : where.test(u.pathname)), { timeout: 6000 }),
    saved: () => page.evaluate(() => JSON.parse(localStorage.getItem("coffee-ghor-v1"))),
    timer: () => page.evaluate(() => JSON.parse(localStorage.getItem("coffee-ghor-timer"))),
    wait: (ms) => page.waitForTimeout(ms),
    clean: async (where) => {
      let bad = await page.evaluate(faults);
      // Words that are still sliding in are off the side for a moment. Only what stays wrong counts.
      if (bad.length) { await page.waitForTimeout(600); bad = await page.evaluate(faults); }
      check(!bad.length, `${where}: ${bad.join(" | ")}`);
    },
    shot: async (name) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, `${name}.png`) }); } },
    close: async () => { same(errors, [], "console errors"); await context.close(); },
  };
  await page.goto(base + url);
  await page.waitForFunction(() => document.querySelector("#root")?.textContent.length > 5);
  await settled(page);
  return app;
}
const settled = (page) => page.evaluate(() => document.fonts.ready.then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))).then(() => {}));

/** Runs in the page: words that are broken, cut off, or outside the screen, on whatever is showing. */
function faults() {
  const out = [], wide = innerWidth, seen = new Set();
  const say = (what, text) => { const s = `${what} "${text.trim().slice(0, 60)}"`; if (!seen.has(s)) { seen.add(s); out.push(s); } };
  const wrong = /\b(undefined|NaN|null)\b|\[object |\*\*/;
  for (const el of document.querySelectorAll("[aria-label], [aria-valuetext]")) {
    for (const a of ["aria-label", "aria-valuetext"]) if (el.checkVisibility() && wrong.test(el.getAttribute(a) ?? "")) say("bad label", el.getAttribute(a));
  }
  const walker = document.createTreeWalker(document.querySelector("#root"), NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.data, el = n.parentElement;
    if (!text.trim() || !el.checkVisibility()) continue;
    { let sc = false; for (let up = el; up && up.id !== 'root'; up = up.parentElement) if (/auto|scroll/.test(getComputedStyle(up).overflowX) && up.scrollWidth > up.clientWidth + 2) sc = true; if (sc) continue; }
    if (wrong.test(text)) say("bad text", text);
    const range = document.createRange();
    range.selectNodeContents(n);
    const r = range.getBoundingClientRect();
    if (r.left < -0.5 || r.right > wide + 0.5) say("off the side", text);
    if (getComputedStyle(el).overflowX !== "visible" && el.scrollWidth > el.clientWidth + 1) say("cut off", text);
    // Anek Bangla's own box is a little taller than its line, so only a missing line counts.
    if (getComputedStyle(el).overflowY === "hidden" && el.scrollHeight > el.clientHeight + parseFloat(getComputedStyle(el).lineHeight) / 2) say("cut off below", text);
    // A box that hides what does not fit, on the way up. Scrolling parts stop the search: there the rest can be reached.
    for (let up = el.parentElement; up && up.id !== "root"; up = up.parentElement) {
      const o = getComputedStyle(up);
      if (/auto|scroll/.test(o.overflowY)) break;
      const b = up.getBoundingClientRect();
      if (o.overflowX === "hidden" && b.width && (r.left < b.left - 1 || r.right > b.right + 1 || r.top < b.top - 3 || r.bottom > b.bottom + 3)) { say("clipped", text); break; }
    }
    // A word split over two lines is a word that did not fit.
    for (const m of text.matchAll(/[\p{L}\p{N}.,:%]+/gu)) {
      range.setStart(n, m.index);
      range.setEnd(n, m.index + m[0].length);
      const lines = [...range.getClientRects()];
      if (lines.length > 1 && lines.at(-1).top > lines[0].top + 4) say("word split", m[0]);
    }
  }
  return out;
}

/** From any step to the finish. */
async function walk(a) {
  for (let i = 0; ; i++) {
    check(i < 40, "Finish never came");
    await a.button(/^(Next|Finish)$/).waitFor();
    if (await a.button("Finish").isVisible()) break;
    await a.tap("Next");
    // A step ignores its buttons for a moment, because that is the end of a double tap.
    await a.wait(450);
  }
  await a.wait(700);
  await a.tap("Finish");
  await a.arrives(/^\/done\//);
}

/* ---------- Flows ---------- */
const flows = {
  async "first run to a rated drink"() {
    const a = await open(null);
    await a.arrives("/welcome");
    await a.twice("Set up my kitchen");
    for (const question of ["Which moka pot do you have?", "How do you grind your coffee?", "How should it look?"]) {
      await a.wait(500);
      await a.sees(question);
      await a.twice("Next");
    }
    await a.sees("What shall we make first?");
    await a.wait(500);
    await a.tap(/^Cappuccino/);
    await a.arrives("/drink/cappuccino");
    await a.wait(500);
    await a.tap(/^Start making/);
    await a.arrives("/cook/cappuccino");
    for (let i = 0; !(await a.button("Finish").isVisible()); i++) { check(i < 30, "Finish never came"); await a.tap("Next"); await a.wait(450); }
    // The second tap of the last Next lands on Finish, and must not count.
    await a.wait(700);
    await a.twice("Finish");
    await a.arrives(/^\/done\//);
    await a.wait(300);
    same((await a.saved()).log.length, 1, "drinks after a double tap on Finish");
    await a.sees("Enjoy your Cappuccino");
    await a.tap("5 stars", "radio");
    await a.twice("Next person");
    await a.sees("Person 2 of 2: how was your cup?");
    await a.tap("3 stars", "radio");
    await a.page.getByRole("checkbox").first().click();
    await a.wait(700);
    await a.twice("Save all");
    await a.sees("For next time");
    await a.wait(300);
    const S = await a.saved();
    same(a.path(), `/done/${S.log[0].t}`, "a double tap on Save stays on the summary");
    same([S.log.length, S.log[0].ratings.map((r) => r.rating), S.log[0].rating], [1, [5, 3], 4], "the rating");
    check(S.log[0].issues.length === 1, "what was off is saved");
    await a.clean("the finish");
    await a.shot("first-run");
    // Five stars bring a badge. It is on top until it is closed, and the double tap on Save did not close it.
    await a.sees("Perfect Cup");
    await a.tap("Continue");
    await a.wait(700);
    await a.tap("Done");
    await a.arrives("/");
    await a.button(/^Cappuccino\..*4 stars/i).waitFor();
    await a.clean("home");
    await a.close();
  },

  async "a double tap on Next does not finish"() {
    const a = await open(cooking("cappuccino", 0));
    await a.arrives("/cook/cappuccino");
    const total = Number((await a.page.getByText(/^\d+ of \d+$/).first().textContent()).split(" ")[2]);
    for (let i = 0; i < total - 2; i++) { await a.wait(450); await a.tap("Next"); }
    await a.wait(450);
    await a.twice("Next");
    await a.wait(400);
    same([a.path(), (await a.saved()).log.length], ["/cook/cappuccino", 0], "still on the last step");
    await a.close();
  },

  async "reload with a timer running"() {
    const a = await open(cooking("cappuccino", BREW), "/");
    await a.arrives("/cook/cappuccino");
    await a.tap("Start the timer");
    await a.button("Stop the timer").waitFor();
    const before = await a.timer();
    await a.page.goto(base + "/");
    await a.arrives("/cook/cappuccino");
    await a.button("Stop the timer").waitFor();
    same([(await a.saved()).step, (await a.timer()).endAt], [BREW, before.endAt], "the step and the end time");
    // It runs on from another step, and its row leads back to it.
    await a.wait(450);
    await a.tap("Next");
    await a.tap(/Watch the coffee come out/);
    await a.button("Stop the timer").waitFor();
    same((await a.saved()).step, BREW, "back at the timer's step");
    await a.tap("Exit");
    await a.arrives("/drink/cappuccino");
    await a.sees("Cappuccino timer");
    await a.wait(500);
    await a.tap("Back");
    await a.arrives("/");
    // The running timer is the way back in, so there is no second row for the same step.
    await a.sees("Cappuccino timer");
    await a.wait(500);
    await a.tap(/^Cappuccino timer/);
    await a.arrives("/cook/cappuccino");
    await a.twice("Stop the timer");
    await a.button("Start the timer").waitFor();
    await a.wait(200);
    same(await a.timer(), null, "stopped, and a double tap did not start it again");
    await a.close();
  },

  async "a timer runs out"() {
    const a = await open(cooking("cappuccino", BREW), "/cook/cappuccino", { clock: true });
    await a.tap("Start the timer");
    await a.button("Stop the timer").waitFor();
    await a.page.clock.fastForward(150_000);
    await a.sees(/^2:(30|29)$/);
    await a.page.clock.fastForward(151_000);
    await a.page.getByRole("timer", { name: /^Time is up/ }).waitFor();
    await a.button("Start the timer again").waitFor();
    await a.clean("timer done");
    await a.shot("timer-done");
    // Its step has been seen, so it does not follow along.
    await a.tap("Next");
    await a.page.clock.fastForward(500);
    same(await a.timer(), null, "a finished timer is cleared");
    await a.close();
  },

  async "a timer runs out on another screen"() {
    const a = await open(kitchen({ drink: "cappuccino", view: "setup", step: BREW }), "/learn", { timer: { drink: "cappuccino", step: BREW, total: 300, left: 3 } });
    await a.sees(/time is up/i);
    await a.clean("time is up on Learn");
    await a.tap("Make", "tab");
    await a.sees("Cappuccino: time is up");
    await a.close();
  },

  async "leave a rating half way, and rate later"() {
    const old = { d: "latte", n: 1, t: Date.now() - DAY, rating: 0, issues: [] }, t = Date.now() - 60_000;
    const a = await open(kitchen({ log: [old, { d: "mocha", n: 3, t, rating: 0, issues: [] }], badges: ["first"], seenBadges: ["first"] }));
    await a.tap(/^2 drinks to rate/);
    await a.arrives(`/rate/${t}`);
    await a.tap("4 stars", "radio");
    await a.tap("Next person");
    await a.sees(/^Person 2 of 3/);
    await a.wait(500);
    await a.tap("Close");
    await a.arrives("/");
    await a.wait(500);
    same((await a.saved()).log[1].rating, 0, "nothing is saved half way");
    await a.tap(/^2 drinks to rate/);
    await a.sees(/^Person 2 of 3/);
    await a.wait(700);
    await a.twice(/^Finish now/);
    await a.sees("For next time");
    await a.wait(300);
    same((await a.saved()).log[1].ratings.length, 1, "one rating saved");
    same(a.path(), `/rate/${t}`, "still on the rating");
    await a.wait(600);
    await a.tap("Done");
    await a.arrives("/");
    await a.wait(500);
    await a.tap("Learn", "tab");
    await a.wait(500);
    await a.tap(/^Rate your Latte, plus 10 XP/);
    await a.arrives(`/rate/${old.t}`);
    await a.tap("5 stars", "radio");
    await a.twice("Save rating");
    await a.wait(300);
    const S = await a.saved();
    same([S.log.length, S.log[0].rating], [2, 5], "the older drink is rated");
    await a.close();
  },

  async "switch language in the middle of a step"() {
    const a = await open(cooking("latte", BREW));
    await a.tap("Start the timer");
    const end = (await a.timer()).endAt;
    await a.tap("Banglish", "radio");
    await a.sees("Coffee ber hote dekho");
    await a.clean("Banglish");
    let S = await a.saved();
    same([S.lang, S.step, (await a.timer()).endAt], ["bn", BREW, end], "same step, same timer");
    await a.page.reload();
    await a.sees("Coffee ber hote dekho");
    await a.tap("English", "radio");
    await a.sees("Watch the coffee come out");
    S = await a.saved();
    same([S.lang, S.step], ["en", BREW], "back in English");
    await a.close();
  },

  async "change the kitchen in the middle of a recipe"() {
    const small = { people: 6, mokaSize: 3, mokaWater: 150, mokaCoffee: 15 };
    const a = await open(cooking("mocha", 6, small));
    await a.arrives("/cook/mocha");
    await a.wait(500);
    await a.tap("Next");
    await a.tap("Exit");
    await a.wait(500);
    await a.tap("Back");
    await a.arrives("/");
    await a.sees("Resume Mocha");
    await a.tap("Pantry", "tab");
    await a.tap(/^Milk$|^Milk,/, "switch");
    await a.wait(500);
    await a.tap(/^Moka pot/);
    await a.arrives("/equipment");
    await a.tap(/^9 cup pot/, "radio");
    await a.tap(/Manual/, "radio");
    await a.wait(500);
    await a.tap("Back");
    await a.arrives("/pantry");
    await a.wait(500);
    await a.tap("Make", "tab");
    await a.wait(300);
    check(!(await a.button(/^Resume/).isVisible()), "nothing to resume without milk");
    await a.page.goto(base + "/drink/mocha");
    await a.sees(/^You can't make this yet/);
    await a.clean("a recipe without its milk");
    await a.page.goto(base + "/pantry");
    await a.tap(/^Milk$|^Milk,/, "switch");
    await a.tap("Make", "tab");
    await a.wait(500);
    await a.tap(/^Resume Mocha/);
    await a.arrives("/cook/mocha");
    same((await a.saved()).step, 7, "the same step");
    // The bigger pot was not taken, because nobody said yes to starting over. So it is still the end of the first of three.
    await a.wait(500);
    await a.tap("Skip to the milk");
    await a.wait(500);
    await walk(a);
    await a.close();

    // A step past the end of a recipe that got shorter: the last one, and it can still be finished.
    const b = await open(kitchen({ drink: "mocha", view: "setup", step: 13, people: 1 }), "/cook/mocha");
    await b.wait(600);
    await b.clean("a step past the end");
    await walk(b);
    await b.close();
  },

  async "looking at another drink keeps your place"() {
    const a = await open(kitchen({ drink: "latte", view: "setup", step: 4 }), "/learn");
    await a.tap(/^Make your first drink|^Make today's special/);
    await a.arrives(/^\/drink\//);
    await a.page.goto(base + "/drink/cappuccino");
    await a.wait(300);
    const S = await a.saved();
    same([S.drink, S.step], ["latte", 4], "the recipe that is part way");
    await a.close();
  },

  async "a quiz twice"() {
    const a = await open(kitchen(), "/learn/drinks");
    const best = async () => (await a.saved()).quiz.drinks;
    const answer = async (picks) => {
      for (let i = 0; i < picks.length; i++) {
        await a.sees(`Question ${i + 1} of ${picks.length}`);
        await a.page.getByRole("radio").nth(picks[i]).click();
        await a.twice(i === picks.length - 1 ? "See your score" : "Next question");
        await a.wait(120);
      }
    };
    await a.tap("Start the quiz");
    await a.arrives("/quiz/drinks");
    await answer([1, 1, 1]);
    await a.page.getByRole("heading", { name: "You got 2 of 3 right" }).waitFor();
    await a.sees("+30 XP");
    same(await best(), 2, "first score");
    await a.wait(500);
    await a.tap("Try again");
    await answer([1, 0, 1]);
    await a.page.getByRole("heading", { name: "All 3 right" }).waitFor();
    await a.sees("+15 XP");
    await a.clean("quiz result");
    await a.wait(500);
    await a.tap("Try again");
    await answer([0, 1, 0]);
    await a.page.getByRole("heading", { name: "You got 0 of 3 right" }).waitFor();
    same(await best(), 3, "a worse try keeps the best score");
    await a.wait(500);
    await a.tap("Back to lessons");
    await a.arrives("/learn/drinks");
    await a.close();
  },

  async "a double tap opens one page"() {
    const t = Date.now() - 60_000;
    const a = await open(kitchen({ log: [{ d: "mocha", n: 1, t, rating: 0, issues: [] }], badges: ["first"], seenBadges: ["first"] }), "/learn");
    const once = async (name, where) => {
      await a.twice(name);
      await a.arrives(where);
      await a.wait(500);
      await a.page.getByRole("button", { name: /^(Back|Close)$/ }).last().click();
      await a.wait(600);
      same(a.path(), "/learn", `one step back from ${where}`);
    };
    await once(/^The Drinks\./, "/learn/drinks");
    await once(/How XP works/, "/xp");
    await once(/^Rate your Mocha/, `/rate/${t}`);
    await a.tap(/^Moka Pot\./);
    await a.arrives("/learn/moka");
    await a.wait(700);
    await a.tap("Start the quiz");
    await a.arrives("/quiz/moka");
    await a.wait(700);
    await a.twice("Back");
    await a.wait(500);
    same(a.path(), "/learn/moka", "a double tap on Back goes back once");
    await a.close();
  },

  async "a code to the web app and back"() {
    const log = [["cappuccino", 4], ["latte", 5], ["moka", 0]].map(([d, rating], i) => ({ d, n: 2, t: Date.now() - (5 - i) * DAY, rating, issues: rating === 4 ? ["bitter"] : [] }));
    const a = await open(kitchen({ log, learned: { d1: true }, quiz: { moka: 2 }, roast: "dark", mokaSize: 9, mokaWater: 450 }), "/transfer");
    await a.tap("Copy my progress");
    await a.button("Copied").waitFor();
    const code = await a.page.evaluate(() => navigator.clipboard.readText());

    const web = await a.context.newPage();
    await web.goto(`${base}/web/index.html`);
    const [count, back] = await web.evaluate((c) => [importCode(c), exportCode()], code); // eslint-disable-line no-undef
    same(count, 3, "drinks on the web");
    await web.close();

    const b = await open(null);
    await b.tap("I already use Coffee Ghor on the web");
    await b.arrives("/transfer");
    await b.page.evaluate((c) => navigator.clipboard.writeText(c), `Here it is:\n${back.slice(0, 70)}\n${back.slice(70)}`);
    await b.tap("Paste the code");
    await b.sees("This code holds 3 drinks");
    await b.wait(500);
    await b.twice("Bring it here");
    await b.sees("Your progress is here");
    await b.wait(700);
    await b.tap("Start making coffee");
    await b.arrives("/");
    const was = await a.saved(), S = await b.saved();
    for (const k of ["log", "learned", "quiz", "inv", "roast", "mokaSize", "mokaWater", "people"]) same(S[k], was[k], k);
    check(S.setupDone, "setup counts as done");
    await b.wait(300);
    same(b.path(), "/", "no second welcome");
    await a.close(); await b.close();
  },

  async "a hostile code"() {
    const pack = (o) => "CG1." + Buffer.from(typeof o === "string" ? o : JSON.stringify(o)).toString("base64");
    const nasty = pack(`{"v":1,"__proto__":{"polluted":1},"constructor":{"prototype":{"polluted":1}},"log":[{"d":"constructor","t":1},{"d":"latte","n":1e99,"t":"1700000000000","rating":"5","issues":["bitter","__proto__","<img src=x onerror=alert(1)>"]},{"d":"mocha","n":-4,"t":1700000000000,"ratings":[{"rating":99},null,"x"]},null,7],"learned":{"d1":true,"__proto__":true,"zz":true},"quiz":{"moka":999,"nope":3},"inv":{"milk":"yes","evil":true},"past":{"xp":1e300,"cups":-1,"drinks":["latte","<b>"]},"badges":["first","toString"],"set":{"drink":"hasOwnProperty","people":1e9,"lang":"<script>","mokaSize":"4","mokaWater":1e9,"pitcher":-1,"yieldPct":"x"}}`);
    const a = await open(kitchen({ log: [{ d: "moka", n: 1, t: 1600000000000, rating: 3, issues: [] }] }), "/transfer");
    await a.tap("Paste here", "radio");
    const box = a.page.getByRole("textbox", { name: "Progress code" });
    for (const bad of ["hello", "CG1.", "CG1.AAAA", pack("null"), pack("[]"), pack({ v: 2 }), pack({}).slice(0, 7), "CG1." + "A".repeat(5000)]) {
      await box.fill(bad);
      await a.sees(/^This (is not a progress code|code is not complete)$/);
    }
    await a.clean("a bad code");
    await box.fill(nasty);
    await a.sees(/^This code holds/);
    await a.clean("a hostile code");
    await a.wait(500);
    await a.tap("Add it to this phone");
    await a.sees("Your progress is here");
    await a.clean("after a hostile code");
    const S = await a.saved();
    check(await a.page.evaluate(() => ({}).polluted === undefined), "prototype untouched");
    check(S.log.every((x) => IDS.includes(x.d) && x.n >= 1 && x.n <= 20 && x.rating <= 5), "sane drinks");
    check(S.people <= 20 && S.mokaWater <= 600 && S.pitcher >= 100 && IDS.includes(S.drink) && S.lang === "en", "sane settings");
    for (const url of ["/", "/pantry", "/learn", "/xp", "/drink/latte", "/cook/latte"]) { await a.page.goto(base + url); await a.wait(400); await a.clean(`${url} after a hostile code`); }
    await a.close();
  },

  async "a corrupt save"() {
    const saves = {
      "{": "/welcome", "": "/welcome", null: "/", "[]": "/", "\"x\"": "/", "{}": "/",
      [JSON.stringify({ setupDone: true, view: "cook", drink: "latte", step: 999, people: "NaN", log: "x", inv: 4, quiz: [], learned: null, past: 3, badges: {} })]: "/cook/latte",
      [JSON.stringify({ setupDone: true, view: "cook", drink: "tea", step: -4, mokaSize: "4", mokaWater: null, pitcher: "1e999", yieldPct: 0, inv: {} })]: "/cook/cappuccino",
      [JSON.stringify({ setupDone: true, view: "done", log: [{ d: "latte", t: 5 }, { d: "latte", t: 5 }, { d: "x" }, null, { d: "mocha", t: 9e99, rating: "5" }] })]: "/",
    };
    for (const [save, where] of Object.entries(saves)) {
      const a = await open(save, "/", { timer: { drink: 7, step: "x", total: null, left: 60 } });
      await a.wait(500);
      if (save !== "null" && save !== "[]" && save !== "\"x\"") same(a.path(), where, `opens with ${save.slice(0, 40)}`);
      await a.clean(`save ${save.slice(0, 40)}`);
      if (a.path() !== "/welcome") for (const url of ["/pantry", "/learn", "/drink/fcookies"]) { await a.page.goto(base + url); await a.wait(250); await a.clean(`${url} with ${save.slice(0, 40)}`); }
      await a.close();
    }
  },

  async "every page at both widths"() {
    const t = Date.now() - 60_000;
    const log = [...IDS.map((d, i) => ({ d, n: 3, t: t - (i + 1) * DAY, rating: 0, issues: [], ...(i % 3 ? { ratings: [{ rating: 5, issues: [] }, { rating: 2, issues: ["bitter", "weak"] }] } : {}) })), { d: "fbutterscotch", n: 20, t, rating: 0, issues: [] }];
    const pages = ["/", "/pantry", "/equipment", "/settings", "/learn", "/xp", "/transfer", "/welcome", `/rate/${t}`, `/rate/${t - 2 * DAY}`, `/done/${t}`, `/done/${t - 3 * DAY}`, ...["drinks", "moka", "milk", "beans", "safety"].flatMap((c) => [`/learn/${c}`, `/quiz/${c}`]), "/drink/nope", "/cook/nope", "/rate/1", "/no/such/page"];
    await Promise.all([[kitchen({ log }), "used"], [kitchen({ inv: {}, grinder: "broken" }), "bare"]].map(async ([save, name]) => {
      const a = await open(save);
      for (const url of pages) {
        await a.page.goto(base + url);
        for (const width of [390, 320]) { await a.page.setViewportSize({ width, height: width === 390 ? 844 : 568 }); await a.wait(220); await a.clean(`${url} ${name} ${width}`); }
      }
      await a.close();
    }));
  },
};

/* ---------- What a pot burns without ---------- */
const LAST = { en: "take it off the heat right away", bn: "SHATHE SHATHE namao" };
/** How much of the words can be read: above the buttons and above where the page fades, in a sentence that says when. */
const readable = (words) => {
  const low = Math.min(...[...document.querySelectorAll("[role=button]")].filter((e) => /^(Next|Back)$/.test(e.getAttribute("aria-label") ?? "")).map((e) => e.getBoundingClientRect().top)) - 24;
  const walker = document.createTreeWalker(document.querySelector("#root"), NodeFilter.SHOW_TEXT), range = document.createRange();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.data.includes(words)) continue;
    range.selectNodeContents(n.parentElement.parentElement);
    const all = range.getBoundingClientRect();
    range.selectNodeContents(n);
    const r = range.getBoundingClientRect();
    let top = 0;
    for (let up = n.parentElement; up && up.id !== "root"; up = up.parentElement) if (/auto|scroll/.test(getComputedStyle(up).overflowY)) top = up.getBoundingClientRect().top;
    if (r.height && r.bottom <= low && r.top >= top && /gurgl/.test(n.parentElement.parentElement.textContent) && all.top >= 0) return true;
  }
  return false;
};
/** The brew step on every size of phone, with its timer running, in both languages. */
async function takeOff(drink) {
  for (const [width, height, text, top, bottom] of [[390, 844, 1, 47, 34], [390, 844, 1.5, 47, 34], [390, 844, 2, 47, 34], [360, 740, 1, 30, 48], [360, 740, 1.3, 30, 48], [360, 740, 2, 30, 48], [375, 667, 1, 20, 0], [375, 667, 1.5, 20, 0], [375, 667, 2, 20, 0], [320, 568, 1, 20, 0], [320, 568, 2, 20, 0]]) {
    const step = drink === "italian" ? 6 : BREW, where = `${drink}, ${width} by ${height}, text ${text}`;
    const a = await open(cooking(drink, step), `/cook/${drink}`, { width, height, text: String(text), still: true, dark: text === 2, timer: { drink, step, total: 300, left: 170 } });
    // The clock and the home indicator take their room, as on a phone.
    const phone = await a.context.newCDPSession(a.page);
    await phone.send("Emulation.setSafeAreaInsetsOverride", { insets: { top, bottom } });
    await a.page.setViewportSize({ width, height: height - 1 });
    for (const lang of ["en", "bn"]) {
      if (lang === "bn") await a.tap("Banglish", "radio");
      await a.wait(250);
      await a.shot(`brew-${drink}-${width}-${text}-${lang}`);
      check(await a.page.evaluate(readable, LAST[lang]), `${where}, ${lang}: "${LAST[lang]}" is out of sight`);
      await a.clean(`${where}, ${lang}`);
    }
    await a.close();
  }
}

/* ---------- The stove ---------- */
/** Six people and a 6 cup pot: the cappuccino needs two. */
const TWO = { people: 6 };
/** Every step to the finish with real taps, the first pot and the second. `twice`: each tap is a double tap. Returns what was shown. */
async function twoPots(a, twice) {
  const press = (name) => (twice ? a.twice(name) : a.tap(name)), seen = [];
  for (let i = 0; i < 40; i++) {
    await a.wait(900);
    seen.push(await a.page.getByRole("heading", { name: /^Step \d+ of \d+\. / }).last().getAttribute("aria-label"));
    if (await a.button("Finish").isVisible()) return seen;
    await press((await a.button(/^Start brew/).isVisible()) ? /^Start brew/ : "Next");
  }
  throw new Error("Finish never came");
}
const STEPS = ["Heat", "Grind", "Pour hot water into the moka base (1/2)", "Put", "Screw", "Watch", "Cool", "Brew 1 more time",
  "Pour hot water into the moka base (2/2)", "Put", "Screw", "Watch", "Cool", "Heat all the milk", "Froth", "Put it together"];
for (const twice of [false, true]) {
  flows[`two pots, ${twice ? "a double tap on every button" : "one tap at a time"}`] = async () => {
    const a = await open(cooking("cappuccino", 0, TWO), "/cook/cappuccino");
    const seen = await twoPots(a, twice), said = seen.map((s) => s.replace(/^Step \d+ of \d+\. /, ""));
    check(said.length === STEPS.length && STEPS.every((s, i) => said[i].startsWith(s)), `every step once: ${said.join(" | ")}`);
    // The title of the step that came is where a screen reader reads on.
    check(twice || (await a.page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? "")).startsWith(seen.at(-1)), "the title has the focus");
    await (twice ? a.twice("Finish") : a.tap("Finish"));
    await a.arrives(/^\/done\//);
    await a.wait(400);
    same((await a.saved()).log.length, 1, "logged once");
    await a.close();
  };
}
Object.assign(flows, {
  async "the first pot's timer is not the second pot's"() {
    const to = async (a, step) => { for (let i = 0; i < 9 && (await a.saved()).step !== step; i++) { await a.tap((await a.button(/^Start brew/).isVisible()) ? /^Start brew/ : "Next"); await a.wait(450); } };
    // Still running: it is about the other pot, and this one can be timed.
    const a = await open(cooking("cappuccino", BREW, TWO), "/cook/cappuccino");
    await a.tap("Start the timer");
    same((await a.timer()).title.bn, "Coffee ber hote dekho", "the title goes with the timer");
    await a.wait(450);
    await a.tap("Next");
    await a.wait(450);
    await to(a, 2);
    await to(a, BREW);
    await a.button("Start the timer").waitFor();
    await a.button("I took the pot off. Stops that timer").waitFor();
    await a.tap("Start the timer");
    await a.button("Stop the timer").waitFor();
    same((await a.timer()).round, 2, "the second pot has its own timer");
    // Back at the first pot the second one's timer leads forward again.
    await a.wait(600);
    for (let i = 0; i < 4; i++) { await a.tap("Back"); await a.wait(450); }
    await a.sees("Brew 1 of 2");
    await a.tap(/Watch the coffee come out/);
    await a.sees("Brew 2 of 2");
    await a.button("Stop the timer").waitFor();
    await a.close();
    // Time was up: the second pot begins with nothing to check.
    const b = await open(cooking("cappuccino", BREW, TWO), "/cook/cappuccino", { timer: { drink: "cappuccino", step: BREW, total: 300, left: 3 } });
    await b.wait(450);
    await b.tap("Next");
    await b.wait(3500);
    await to(b, 2);
    same(await b.timer(), null, "it ended with the first pot");
    await to(b, BREW);
    await b.button("Start the timer").waitFor();
    await b.close();
  },

  "when to take the pot off is read without scrolling, cappuccino": () => takeOff("cappuccino"),
  "when to take the pot off is read without scrolling, italian": () => takeOff("italian"),
});

/* ---------- Small screens, and what a page says ---------- */
/** Where the button at the foot of the page begins, and where the tab bar does. */
const topOf = async (a, name, role = "button") => (await a.page.getByRole(role, { name }).last().boundingBox()).y;
Object.assign(flows, {
  async "every answer of the first run is above Next"() {
    for (const [width, height] of [[375, 667], [320, 568]]) for (const dark of [false, true]) {
      const a = await open(null, "/welcome", { width, height, dark }), where = `${width} ${dark ? "Ember" : "Studio"}`;
      await a.tap("Set up my kitchen");
      await a.sees("1 of 3");
      await a.wait(600);
      const chosen = await a.page.locator("[role=radio][aria-checked=true]").last().boundingBox();
      check(chosen.y + chosen.height <= await topOf(a, "Next"), `${where}: the pot that is chosen is in view`);
      await a.tap("Next");
      await a.sees("2 of 3");
      await a.wait(600);
      const last = await a.page.getByRole("radio", { name: /^No grinder/ }).boundingBox();
      check(last.y + last.height <= await topOf(a, "Next"), `${where}: No grinder is in view`);
      await a.close();
    }
  },

  async "another kind of drink comes into view"() {
    const a = await open(kitchen(), "/", { width: 320, height: 568, still: true });
    const name = a.page.getByText("Butterscotch", { exact: true });
    await a.wait(500);
    await a.tap("Frappes", "radio");
    await a.wait(500);
    const at = await name.boundingBox();
    check(at.y + at.height < await topOf(a, "Make", "tab"), "the names stand above the tab bar");
    await a.close();
    // With room for all of it the page stays where it is.
    const b = await open(kitchen(), "/", { width: 820, height: 1180, still: true });
    await b.wait(500);
    const before = await topOf(b, "Cold", "radio");
    await b.tap("Cold", "radio");
    await b.wait(500);
    same(await topOf(b, "Cold", "radio"), before, "nothing moved");
    await b.close();
  },

  async "a wrong answer says the right one, in view"() {
    for (const text of [undefined, "2"]) {
      const a = await open(kitchen(), "/quiz/moka", { width: 320, height: 568, still: true, text });
      await a.page.getByRole("radio").nth(0).click();
      await a.wait(600);
      const foot = await topOf(a, "Next question");
      for (const words of ["Not quite", /^Right answer: /]) {
        const at = await a.page.getByText(words).first().boundingBox();
        check(at.y >= 56 && at.y + at.height <= foot, `${words} at ${text ?? 1} times`);
      }
      await a.close();
    }
  },

  async "starting over drops a timer that is done, never one that runs"() {
    const save = kitchen({ view: "setup", drink: "cappuccino", step: BREW });
    const a = await open(save, "/drink/cappuccino", { timer: { drink: "cappuccino", step: BREW, total: 300, left: -30 } });
    await a.button(/^Cappuccino: time is up/).waitFor();
    await a.tap("Start over");
    await a.arrives("/cook/cappuccino");
    await a.wait(300);
    same(await a.timer(), null, "the old one is gone");
    await a.close();
    const b = await open(save, "/drink/cappuccino", { timer: { drink: "cappuccino", step: BREW, total: 300, left: 200 } });
    await b.button(/^Cappuccino timer/).waitFor();
    await b.tap("Start over");
    await b.arrives("/cook/cappuccino");
    await b.wait(300);
    const end = (await b.timer()).endAt;
    // It is about the pot before: the new one has its own Start, and the old one a row beside it.
    await toBrew(b);
    await b.button("Start the timer").waitFor();
    await b.button("I took the pot off. Stops that timer").waitFor();
    await b.clean("the new pot beside the old one's timer");
    await b.shot("started-over-brew");
    same((await b.timer()).endAt, end, "it runs on");
    await b.page.goto(base + "/");
    await b.arrives("/cook/cappuccino");
    await b.button("I took the pot off. Stops that timer").waitFor();
    await b.button("Start the timer").waitFor();
    await b.wait(450);
    await b.tap("I took the pot off. Stops that timer");
    await b.wait(200);
    same(await b.timer(), null, "stopped by a person");
    await b.button("Start the timer").waitFor();
    await b.wait(600);
    await b.tap("Start the timer");
    await b.button("Stop the timer").waitFor();
    same((await b.timer()).round, 1, "the new pot's own");
    await b.close();
    // It ends during the first steps: the new brew step still does not say that its time is up.
    const c = await open(save, "/drink/cappuccino", { timer: { drink: "cappuccino", step: BREW, total: 300, left: 3 } });
    await c.button(/^Cappuccino timer/).waitFor();
    await c.tap("Start over");
    await c.arrives("/cook/cappuccino");
    await c.wait(3500);
    await toBrew(c);
    await c.button("Start the timer").waitFor();
    await c.button("I took the pot off. Stops that timer").waitFor();
    check(!(await c.button("Start the timer again").isVisible()), "nothing to start again");
    await c.close();
  },

  async "a new pot size leaves the old pot's timer beside the new one's"() {
    const a = await open(kitchen({ view: "setup", drink: "cappuccino", step: BREW, mokaSize: 6, mokaWater: 300, mokaCoffee: 28 }), "/equipment", { timer: { drink: "cappuccino", step: BREW, total: 300, left: 200 } });
    a.page.on("dialog", (d) => void d.accept());
    await a.tap(/^3 cup pot/, "radio");
    await a.wait(300);
    same([(await a.saved()).step, (await a.timer()).round], [0, 0], "started over, and the timer is an earlier pot's");
    await a.page.goto(base + "/drink/cappuccino");
    await a.tap(/^Start making/);
    await a.arrives("/cook/cappuccino");
    await toBrew(a);
    await a.button("Start the timer").waitFor();
    await a.button("I took the pot off. Stops that timer").waitFor();
    await a.close();
  },

  async "the timer is on every page of Learn"() {
    const a = await open(kitchen(), "/learn/moka", { timer: { drink: "cappuccino", step: BREW, total: 300, left: 200 } });
    for (const url of ["/learn/moka", "/quiz/moka", "/xp"]) {
      if (a.path() !== url) await a.page.goto(base + url);
      await a.button(/^Cappuccino timer/).waitFor();
      await a.clean(`${url} with a timer`);
    }
    await a.tap(/^Cappuccino timer/);
    await a.arrives("/cook/cappuccino");
    await a.close();
  },
});

/* What is part way, what is remembered, and what is asked. */
/** From the first step to the brew step, as a person walks. */
async function toBrew(a) {
  for (let i = 0; !(await a.button(/^Start the timer/).isVisible()); i++) { check(i < 12, "the brew step never came"); await a.wait(450); await a.tap("Next"); await a.wait(100); }
}
/** The weight of the beans, on the recipe page and in the step that grinds them. */
const gramsOf = async (a, words) => { const t = a.page.getByText(words).or(a.page.getByLabel(words)).locator("visible=true").first(); await t.waitFor(); return (await t.evaluate((e) => `${e.getAttribute("aria-label") ?? ""} ${e.textContent}`)).match(/(\d+) ?g/)?.[1]; };
const chosen = (a, name) => a.page.getByRole("radio", { name, checked: true }).waitFor();
const STRONG = '[["strength","kora",""]]';
/** Advice that was taken while the latte is part way. */
const withAdvice = async (more, url, extra) => {
  const a = await open(kitchen({ drink: "latte", people: 4, view: "setup", step: 5, ...more }), "/learn");
  await a.page.evaluate(([held, places]) => { localStorage.setItem("coffee-ghor-pending", held); if (places) localStorage.setItem("coffee-ghor-places", JSON.stringify(places)); }, [STRONG, extra]);
  await a.page.goto(base + url);
  return a;
};
const left = (drink, step, more = {}) => ({ drink, step, people: 4, strength: "normal", sweet: "normal", roast: "medium", source: "auto", t: Date.now() - 60_000, ...more });
Object.assign(flows, {
  async "the old pot's timer does not move the new one, and goes on past Finish"() {
    const save = kitchen({ view: "setup", drink: "cappuccino", step: 1 });
    // Round 0: a pot from before the drink was started over. This is the address of its alert.
    const a = await open(save, "/cook/cappuccino", { timer: { drink: "cappuccino", step: BREW, total: 300, left: 280, round: 0 } });
    await a.sees(/^2 of \d+$/);
    await a.button("I took the pot off. Stops that timer").waitFor();
    await a.wait(500);
    same((await a.saved()).step, 1, "it stays at its own step");
    const end = (await a.timer()).endAt;
    for (let i = 0; i < 20 && !(await a.button("Finish").isVisible()); i++) { await a.wait(450); await a.tap(/^(Next$|Skip to)/); }
    await a.wait(700);
    await a.tap("Finish");
    await a.arrives(/^\/done\//);
    await a.button(/^Cappuccino timer/).waitFor();
    same((await a.timer()).endAt, end, "nobody stopped it");
    await a.close();
  },

  async "Home says the same steps as the page it opens, with advice waiting"() {
    const a = await withAdvice({}, "/");
    const card = await a.button(/^Make it, /).first().getAttribute("aria-label");
    const [, steps] = /(\d+) steps/.exec(card);
    await a.tap(/^Make it, /);
    await a.arrives(/^\/drink\//);
    await a.sees(new RegExp(`${steps} steps`));
    await a.close();
  },

  async "the beans on the page are the beans in the steps, with advice waiting"() {
    const a = await withAdvice({}, "/drink/mocha");
    await chosen(a, "Strong");
    const page = await gramsOf(a, /\d+ g/);
    await a.shot("held-page");
    await a.tap(/^Start making/);
    await a.arrives("/cook/mocha");
    await a.wait(450);
    await a.tap("Next");
    await a.wait(300);
    same([page, await gramsOf(a, /Grind \d+ g/)], ["56", "56"], "grams on the page and in the step");
    // The latte still has its own.
    await a.page.goto(base + "/drink/latte");
    await a.sees(/^For 4, normal strength/);
    await a.tap("Resume at step 6");
    await a.arrives("/cook/latte");
    await a.wait(300);
    same([(await a.saved()).strength, (await a.saved()).step], ["normal", 5], "the latte goes on as it was");
    await a.close();
    // Another choice on that page is newer than the advice.
    const b = await withAdvice({}, "/drink/mocha");
    await b.tap("Normal", "radio");
    await b.wait(200);
    await b.tap("More people");
    await b.wait(200);
    await chosen(b, "Normal");
    await b.tap(/^Start making/);
    await b.arrives("/cook/mocha");
    same((await b.saved()).strength, "normal", "and is started so");
    await b.close();
  },

  async "starting over keeps the amounts on the page, and the advice waits"() {
    // The drink you are on, and one that was left part way.
    for (const [url, drink, places] of [["/drink/latte", "latte"], ["/drink/mocha", "mocha", [left("mocha", 3)]]]) {
      const a = await withAdvice({}, url, places);
      await a.sees(/^For 4, normal strength/);
      const page = await gramsOf(a, /\d+ g/);
      await a.tap("Start over");
      await a.arrives(`/cook/${drink}`);
      await a.wait(450);
      await a.tap("Next");
      await a.wait(300);
      same([await gramsOf(a, /Grind \d+ g/), (await a.saved()).strength], [page, "normal"], `${drink}: as the page said`);
      await a.wait(200);
      await walk(a);
      await a.wait(300);
      same((await a.saved()).strength, "kora", `${drink}: after Finish the advice counts`);
      await a.close();
    }
  },

  async "a drink left part way is offered from its own place"() {
    const places = [left("latte", 7, { people: 3 })], from = async () => {
      const a = await open(kitchen({ drink: "mocha", view: "setup", step: 2 }), "/learn");
      await a.page.evaluate((p) => localStorage.setItem("coffee-ghor-places", JSON.stringify(p)), places);
      await a.page.goto(base + "/drink/latte");
      await a.button(/^Resume at step 8/).waitFor();
      await a.button("Start over").waitFor();
      await a.sees(/^For 3, normal strength/);
      check(!(await a.button("More people").isVisible()), "the amounts are locked");
      return a;
    };
    const drinks = (a) => a.page.evaluate(() => JSON.parse(localStorage.getItem("coffee-ghor-places") ?? "[]").map((p) => [p.drink, p.step]));
    const a = await from();
    await a.clean("a drink left part way");
    await a.shot("left-part-way");
    await a.tap(/^Resume at step 8/);
    await a.arrives("/cook/latte");
    await a.wait(300);
    const S = await a.saved();
    same([S.drink, S.step, S.people, await drinks(a)], ["latte", 7, 3, [["mocha", 2]]], "it goes on, and the mocha waits");
    await a.close();
    const b = await from();
    await b.tap("Start over");
    await b.arrives("/cook/latte");
    await b.wait(500);
    same([(await b.saved()).step, await drinks(b)], [0, [["mocha", 2]]], "from the top, and the old place is gone");
    await b.tap("Exit");
    await b.arrives("/drink/latte");
    await b.button(/^Start making/).waitFor();
    await b.close();
    // Other amounts are asked about first, and they are the ones that stay.
    const c = await from();
    const asked = [];
    c.page.on("dialog", (d) => { asked.push(d.message()); void d.accept(); });
    await c.tap(/^For 3, normal strength/);
    check(/You are at step 8 of \d+/.test(asked[0]), `it says where you are: ${asked[0]}`);
    await c.tap("Fewer people");
    await c.wait(200);
    same([(await c.saved()).drink, (await c.saved()).people, await drinks(c)], ["latte", 2, [["mocha", 2]]], "for two now");
    await c.button(/^Start making/).waitFor();
    await c.close();
  },

  async "advice for one cup waits for the drink on the stove"() {
    const t = Date.now() - 60_000;
    const a = await open(kitchen({ drink: "latte", people: 4, view: "setup", step: 8, log: [{ d: "mocha", n: 1, t, rating: 0, issues: [] }], badges: ["first"], seenBadges: ["first"] }), `/rate/${t}`);
    await a.tap("2 stars", "radio");
    await a.tap(/weak/i, "checkbox");
    await a.wait(700);
    await a.tap("Save rating");
    await a.wait(300);
    await a.tap(/Strong strength/);
    await a.sees("Saved for next time");
    const S = await a.saved();
    same([S.strength, S.step], ["normal", 8], "the latte goes on as it was started");
    await a.page.goto(base + "/drink/latte");
    await a.tap(/^Resume at step 9/);
    await a.arrives("/cook/latte");
    await a.wait(500);
    await walk(a);
    await a.wait(300);
    same((await a.saved()).strength, "kora", "the next drink has it");
    await a.close();
  },

  async "another pot asks before a drink starts over"() {
    const a = await open(kitchen({ drink: "latte", people: 4, view: "setup", step: 8, mokaSize: 6, mokaWater: 300, mokaCoffee: 28 }), "/equipment");
    const asked = [];
    let yes = false;
    a.page.on("dialog", (d) => { asked.push(d.message()); void (yes ? d.accept() : d.dismiss()); });
    const now = async () => { await a.wait(200); const S = await a.saved(); return [S.mokaSize, S.mokaWater, S.step]; };
    await a.tap(/^3 cup pot/, "radio");
    same(await now(), [6, 300, 8], "after no");
    check(asked.length === 1 && /Latte \(step 9 of \d+\)/.test(asked[0]), `the question names the drink: ${asked[0]}`);
    // The three questions from the start are another way to the same pots.
    await a.tap(/^Set up equipment again/);
    await a.arrives("/welcome");
    await a.wait(500);
    await a.tap(/^3 cup pot/, "radio");
    same(await now(), [6, 300, 8], "after no, from the questions");
    await a.page.goto(base + "/equipment");
    // Coffee that is ground does not care about another grinder.
    await a.tap(/Manual/, "radio");
    await a.wait(200);
    same([(await a.saved()).grinderType, asked.length], ["manual", 2], "no question about the grinder");
    await a.page.goto(base + "/drink/latte");
    await a.button(/^Resume at step 9/).waitFor();
    yes = true;
    await a.page.goto(base + "/equipment");
    await a.tap(/^3 cup pot/, "radio");
    same(await now(), [3, 150, 0], "after yes");
    await a.tap(/^9 cup pot/, "radio");
    same([(await now())[0], asked.length], [9, 3], "nothing is part way now, so nothing is asked");
    await a.close();
  },

  async "a code says that what is part way starts over"() {
    const a = await open(kitchen({ drink: "latte", people: 4, view: "setup", step: 8 }), "/transfer");
    await a.tap("Paste here", "radio");
    const code = "CG1." + Buffer.from(JSON.stringify({ v: 1, log: [{ d: "moka", n: 1, t: 1600000000000 }], set: { drink: "latte", people: 4, mokaSize: 3, mokaWater: 150, mokaCoffee: 16 } })).toString("base64");
    await a.page.getByRole("textbox", { name: "Progress code" }).fill(code);
    await a.sees("What you are making starts over");
    await a.sees(/Latte \(step 9 of/);
    await a.clean("a code with a drink part way");
    await a.shot("code-part-way");
    await a.wait(500);
    await a.tap("Add it to this phone");
    await a.sees("Your progress is here");
    await a.page.goto(base + "/cook/latte");
    await a.sees(/^1 of \d+$/);
    await a.close();
  },

  async "a timer keeps its name when another drink changes"() {
    const title = { en: "Watch the coffee come out", bn: "Coffee ber hote dekho" };
    const a = await open(kitchen({ drink: "latte", view: "setup", step: 0, sweet: "none" }), "/drink/latte", { timer: { drink: "italian", step: 6, total: 300, left: 200, title } });
    await a.button(/^Italian Moka timer.*Watch the coffee come out/).waitFor();
    for (const url of ["/pantry", "/learn", "/equipment", "/settings"]) { await a.page.goto(base + url); await a.button(/^Italian Moka timer.*Watch the coffee come out/).waitFor(); await a.clean(`${url} with a timer`); }
    await a.page.goto(base + "/drink/latte");
    // Without sugar the step has another number, and the row still opens the right one.
    await a.tap(/^Italian Moka timer/);
    await a.arrives("/cook/italian");
    await a.page.getByRole("heading", { name: /Watch the coffee come out/ }).last().waitFor();
    await a.close();
  },

  async "a finished timer is forgotten after ten minutes"() {
    const a = await open(cooking("cappuccino", BREW), "/cook/cappuccino", { clock: true });
    await a.tap("Start the timer");
    await a.button("Stop the timer").waitFor();
    const t = await a.timer();
    same([t.round, t.title.en], [1, "Watch the coffee come out"], "its pot and its title");
    await a.page.clock.fastForward(301_000);
    await a.button("Start the timer again").waitFor();
    await a.page.clock.fastForward(601_000);
    await a.page.getByRole("button", { name: "Start the timer", exact: true }).waitFor();
    same(await a.timer(), null, "nothing is left of it");
    await a.close();
  },

  async "the words stay while the timer rings"() {
    const a = await open(kitchen({ drink: "cappuccino", view: "setup", step: BREW }), "/learn", { timer: { drink: "cappuccino", step: BREW, total: 300, left: 5 } });
    await a.button(/^Cappuccino timer/).waitFor();
    // Scrolled away from the row that says it.
    await a.page.mouse.move(195, 500);
    await a.page.mouse.wheel(0, 900);
    const seen = () => a.page.getByText("Cappuccino: time is up", { exact: true }).evaluateAll((all) => all.filter((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }).length);
    await a.wait(11_000);
    same(await seen(), 1, "still there six seconds after the end");
    await a.shot("ringing-on-learn");
    await a.page.mouse.click(5, 400);
    await a.wait(4000);
    same(await seen(), 0, "after a touch it goes as any other does");
    await a.close();
  },

  async "Finish keeps the stars on the screen"() {
    const t = Date.now() - 60_000;
    const a = await open(kitchen({ log: [{ d: "mocha", n: 3, t, rating: 0, issues: [] }], badges: ["first"], seenBadges: ["first"] }), `/rate/${t}`);
    await a.tap("3 stars", "radio");
    await a.wait(700);
    await a.tap("Next person");
    await a.sees(/^Person 2 of 3/);
    await a.tap("5 stars", "radio");
    await a.wait(700);
    await a.tap("Finish now, with 2 ratings");
    await a.wait(300);
    same((await a.saved()).log[0].ratings.map((r) => r.rating), [3, 5], "both cups");
    await a.close();
  },

  async "yesterday's recipe does not open again"() {
    const a = await open(cooking("cappuccino", 9), "/learn");
    const old = (hours) => a.page.evaluate((h) => localStorage.setItem("coffee-ghor-step-time", String(Date.now() - h * 3600e3)), hours);
    await old(2);
    await a.page.goto(base + "/");
    await a.arrives("/cook/cappuccino");
    await a.sees(/^10 of \d+$/);
    await old(4);
    await a.page.goto(base + "/");
    await a.wait(700);
    same([a.path(), (await a.saved()).step, (await a.saved()).log.length], ["/", 0, 0], "home, from the top, and nothing logged");
    check(!(await a.button(/^Resume/).isVisible()), "no row to resume it");
    await a.close();
  },
});

/** Every drink from the shelf to the finish, in one language. Each step is checked at both widths. */
const HOMES = {
  // The usual kitchen, and one that makes the longest steps: many people, a small pot, no scale.
  usual: { people: 2 },
  hard: { people: 20, mokaSize: 3, mokaWater: 150, mokaCoffee: 15, pitcher: 250, grinderType: "manual", strength: "strong", inv: { ...FULL, scale: false, kettle: false, flask: false } },
};
for (const id of IDS) {
  for (const lang of ["en", "bn"]) {
    flows[`walk ${id} ${lang}`] = async () => {
      for (const [name, home] of Object.entries(HOMES)) {
        const a = await open(kitchen({ ...home, lang }), `/drink/${id}`, { still: true });
        const look = async (where) => {
          for (const [width, height] of [[390, 844], [320, 568]]) {
            await a.page.setViewportSize({ width, height });
            // The step measures itself again after a turn or a resize.
            await a.wait(90);
            await a.clean(`${where}, ${name} kitchen, ${width} wide`);
          }
        };
        await look("recipe");
        await a.tap(/^Start making/);
        await a.arrives(`/cook/${id}`);
        for (let i = 1; ; i++) {
          check(i < 40, "Finish never came");
          await a.sees(new RegExp(`^${i} of \\d+$`));
          await look(`step ${i}`);
          if (await a.button("Finish").isVisible()) break;
          await a.wait(400);
          // "Brew again" has a way past the other pots instead of Next, in the language of the steps.
          await a.tap(/^(Next$|Skip to|Shorashori|Porer step)/);
        }
        await a.shot(`last-${id}-${lang}-${name}`);
        await a.wait(500);
        await a.tap("Finish");
        await a.arrives(/^\/done\//);
        await a.wait(100);
        await look("finish");
        same((await a.saved()).log.length, 1, "logged once");
        await a.close();
      }
    };
  }
}

/* A first drink always brings a badge. The stars must still stand above the button, with room for the bar at the foot of an iPhone. */
for (const dark of [false, true]) {
  flows[`a new badge leaves room for the stars, ${dark ? "Ember" : "Studio"}`] = async () => {
    for (const [width, height] of [[390, 844], [402, 874], [440, 956]]) {
      const a = await open(cooking("cappuccino", 99), "/cook/cappuccino", { width, height, dark });
      // Finish does not listen at once: a double tap on Next must not end a recipe.
      await a.wait(800);
      await a.tap("Finish");
      await a.sees("New badge: First Cup");
      await a.wait(1200);
      const star = await a.page.getByRole("radio", { name: "4 stars" }).boundingBox(), low = await a.button("Rate it later").boundingBox();
      check(star.y + star.height + 20 <= low.y, `${width} x ${height}: the stars end at ${Math.round(star.y + star.height)}, the button begins at ${Math.round(low.y)}`);
      await a.clean(`finish at ${width}`);
      await a.shot(`badge-${dark ? "dark" : "light"}-${width}`);
      await a.close();
    }
  };
}

/* ---------- Run ---------- */
(async () => {
  await new Promise((r) => { server.listen(0, "127.0.0.1", r); });
  base = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch();
  const began = Date.now(), todo = Object.keys(flows).filter((n) => !only || n.includes(only)), failed = [];
  check(todo.length, `No flow is called "${only}"`);
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    for (let name = todo.shift(); name; name = todo.shift()) {
      const t = Date.now();
      try { await flows[name](); console.log(`ok    ${name} (${((Date.now() - t) / 1000).toFixed(1)} s)`); }
      catch (e) { failed.push(name); console.log(`FAIL  ${name}\n      ${e.message.split("\n").slice(0, 6).join("\n      ")}`); }
    }
  }));
  await browser.close();
  server.close();
  console.log(`${failed.length ? `${failed.length} failed` : "all passed"} in ${Math.round((Date.now() - began) / 1000)} s`);
  process.exit(failed.length ? 1 : 0);
})();
