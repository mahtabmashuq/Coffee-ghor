# For the next agent

An Expo SDK 58 and React Native 0.88 app for iPhone and Android. Read [README.md](README.md) for the commands and [DESIGN.md](DESIGN.md) before you touch a screen. This page holds only what you would otherwise get wrong.

## Do not touch

- `src/core` is a port of `../app.js`. Do not change it for this app. `tests/parity.test.mjs` compares the two. A recipe changes in both places or not at all, and only when the person asks.
- `../app.js`, `../index.html` and everything else outside `mobile/`. That is the web app, and people use it.
- The shape of the saved data (`coffee-ghor-v1`) and the progress code. Both work in the web app too.
- Files a script writes: `src/look/art.gen.ts`, `src/look/tiles.gen.ts`, `src/look/tiles.gen.web.ts`, `assets/look/web`, `assets/brand`, the icons, `assets/tabs`, the ring. README.md names the script for each.
- `ios/` and `android/`. They are generated. Native settings go in `app.json`.

## Safety

This app stands next to an open flame.

- Never shorten, hide or soften a safety word.
- Never stop a timer unless the person does it. A timer is an end time, never a count (`src/timer/clock.ts`).
- A picture of a step must show what `src/core/steps.ts` says at that step.

## Code

- Look first: `src/ui` has the control, `src/theme` the number, `src/look` the colour and the picture.
- Colours from `usePalette()`, corners from `corner(radius.x)`, type from `<Txt type>`, gaps from `space`, movement from `src/theme/motion.ts`, Reduce Motion from `useStill()`, vibration from `feel`. `npm test` fails on most shortcuts.
- Ask a look for a trait, such as `useLook().rows`. Never ask which look it is, except to find a picture.
- Put controls that lie on a picture or on the foot of a page inside `<On ground="art">` or `<On ground="foot">`. They then pick their own fill.
- Open a page with `openPage()` and go back with `goBack()` from `src/lib/nav.ts`, or ask `mayMove()` in a `<Link>`. Without it a double tap opens two.
- What only iPhone has needs something that works on Android and in a browser. `NATIVE_BAR`, `CUP_ZOOM` and `TIMER_IN_BAR` each switch one such thing off in one line.
- No new dependency without asking. If one is needed: `npx expo install <package>`, never `npm install <package>`, so that the version fits the SDK.
- No long dashes and no emoji, in code, comments or documents. English in sentence case.
- Android keeps the sound of a notification channel for ever. A new ring needs a new channel name in `src/timer/alerts.ts`.
- `expo-font`, `expo-router` and the rest change with every SDK. Do not write their API from memory: read the types in `node_modules`, or `npx @expo/agent-cli docs:search <words>`, which needs the network.

## Pictures

- To add or replace one, put the file in `assets/art/<look>/` and run `node scripts/art.mjs`. It lists what is missing, what is borrowed and what is too heavy.
- Do not edit a finished picture. Render it again: [bake/README.md](bake/README.md).
- A picture for one look only is not finished. Both looks have every picture.

## Before you say it is done

```bash
npm run typecheck
npm test
```

Then look at it. Export for the web and go through what you changed, in both looks, at 390 and 320 wide, and with text at 2 times. In the browser preview, `localStorage["coffee-ghor-text-scale"] = "2"` stands in for the phone's text size, and `localStorage["coffee-ghor-look"]` takes `auto`, `studio` or `ember`. If you changed how a screen behaves, run the flow for it in `tests/e2e/flows.js`.

- There is no linter. `npx @expo/agent-cli lint` tries to install one: do not run it.
- A browser proves nothing about alerts, vibration, sound on a locked phone, glass, sheets, or the Back button. Say plainly that you could not try them. Nobody has yet: see README.md.
- When a rule, a role, a trait or a size changes, change DESIGN.md in the same piece of work.
