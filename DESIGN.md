# Coffee Ghor design system

This file is the source of truth for how Coffee Ghor looks and moves. Outside ideas (UI kits, motion libraries, references) are welcome, but they get re-drawn in these tokens, never pasted in with their own colours, fonts or timing.

The values below are copied from `index.html`. If you change a token there, change it here.

## Who it's for

A family making café drinks at home with a moka pot, often a parent reading the steps in Banglish, standing at the stove with wet hands. So the app must be:

- **Calm and readable at arm's length:** large type, one step per screen, high contrast.
- **Warm, like the kitchen it lives in:** coffee browns, cream, a little gold for rewards.
- **Honest:** every animation explains what is happening or what you just did. Nothing decorative.

## Colour

All colours are OKLCH custom properties on `:root`, with a dark set under `prefers-color-scheme: dark`.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `oklch(96.5% .012 70)` | `oklch(18% .015 50)` | page background |
| `--card` | `oklch(98.8% .006 75)` | `oklch(22% .018 50)` | cards, sheets |
| `--ink` | `oklch(24% .03 45)` | `oklch(93% .015 70)` | text |
| `--muted` | `oklch(48% .03 50)` | `oklch(72% .025 60)` | secondary text |
| `--line` | `oklch(89% .02 65)` | `oklch(31% .02 50)` | borders, dividers |
| `--brand` | `oklch(40% .08 45)` | `oklch(74% .09 60)` | primary buttons, selected options |
| `--brand-ink` | `oklch(98.5% .005 75)` | `oklch(18% .015 50)` | text on `--brand` |
| `--soft` | `oklch(93% .022 70)` | `oklch(27% .022 50)` | quiet fills, option groups |
| `--gold` | `oklch(62% .14 68)` | `oklch(80% .13 80)` | XP, stars, rewards only |
| `--ok` / `--warn` / `--bad` | green / amber / red | lighter in dark | status only, never decoration |

Drink colours (`--c-coffee`, `--c-water`, `--c-milk`, `--c-foam`, `--c-whip`) draw the cups and are tied to the recipe's real layers. The kitchen scenes add `--wall`, `--counter`, `--counter-edge`, `--hob`, `--metal`, `--metal-2`, `--water`, `--ice`, `--flame`, `--flame-2`.

Rules:

- Text on any surface meets WCAG AA: 4.5:1 for body, 3:1 for large text. Gold text on brown fails in dark mode, so gold is a fill there with dark text on it.
- Secondary text on coloured surfaces is a tint of that surface's ink, not grey.
- No glows or zero-offset halos. Depth is a shadow with an offset and a soft blur.

## Type

| Role | Font | Size |
|---|---|---|
| Display (titles, step titles, numbers) | Young Serif 400 | 21 to 30 px |
| Body and controls | Atkinson Hyperlegible 400 / 700 | 17 px body, 18 px in step mode |
| Small print | Atkinson Hyperlegible | 13 to 15 px |

Both fonts are self-hosted in `fonts/` under the SIL Open Font License. Numbers use tabular figures. Follow the iOS type scale; don't add sizes between steps.

## Shape and space

- Radii: 14 px (`--radius`) for cards, 9 to 12 px for controls, 16 px for the scene stage, 22 px for sheet tops, 99 px for pills.
- Touch targets are at least 44 px, using a hit-area pseudo-element on compact controls.
- 16 px side gutters on phones. More space above a heading than below it.

## Motion

Motion explains state, confirms an action, or keeps you oriented. If removing an animation loses no meaning, remove it.

| Token / value | Use |
|---|---|
| `--ease`: `cubic-bezier(.22, 1, .36, 1)` | every arrival: exponential ease-out, no reflex bounce |
| 150 ms | immediate feedback (press states) |
| 250 ms | routine changes: option pill, screen change, tab bar |
| 350 to 500 ms | step slide-in, number change, sheets |
| 500 to 800 ms | one authored moment: the finish screen |

Patterns in use:

- **Screen change:** a short slide with a 3 px blur, through the browser's View Transitions; forward goes left, back goes right. The tab bar and status bar hold still.
- **Option groups:** the selected pill slides to the new choice.
- **Changed numbers:** only the digits that changed cross-fade, moving up when the number rises and down when it falls.
- **Errors:** the field shakes once and stays red with a plain-language message.
- **Kitchen scenes:** each step is a tableau on one shared counter. While a timer runs, the scene follows it (`--t` from 0 to 1).
- **Rewards:** confetti, the XP count-up and level-up cards only at the finish and for new levels or badges.

Every animation has a `prefers-reduced-motion` path. Movement stops; state stays visible (scenes still show the timer's progress, the selected option is still marked).

## Writing

- Plain English, short sentences. Standard café drink names, never translated.
- Steps and rating advice can switch to Banglish (EN | BN); drink names stay English.
- No em dashes.

## Outside resources

Free first, licence checked before anything ships, then re-drawn in these tokens.

| Source | What we took | Licence |
|---|---|---|
| [Transitions.dev](https://transitions.dev) | The ideas and tuning (distances, blur, timing) for the sliding option pill, the changed-digit cross-fade, the error shake and the screen slide. Re-written for our markup and tokens. | Transitions.dev License: free transitions may be used and modified in products; the collection itself may not be redistributed. |
| [Young Serif](https://github.com/noirblancrouge/YoungSerif), [Atkinson Hyperlegible](https://www.brailleinstitute.org/freefont/) | Fonts | SIL Open Font License 1.1 (copies in `fonts/`) |
| [Impeccable](https://impeccable.style) | Design and motion guidance used to review the UI | Guidance only, no code |

Looked at and not used: beUI, Bencho and Kobra (React components; overlap with the above), Evil Charts (MIT, but a ratings chart would be decoration here), Bencho's interface sounds (sound without an opt-in), HorizonX, Scroll Shaders and Arc UI (paid), and affectUI, boardUI, Scrolltide, Vanta UI, CTA Gallery, Footer Design and Libraries.dev (made for dashboards, AI apps or marketing pages, which this app doesn't have).
