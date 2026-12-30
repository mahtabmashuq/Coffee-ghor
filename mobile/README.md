# Coffee Ghor for iPhone and Android

The native app, built with Expo and React Native. It has the same 14 recipes, maths, Banglish steps and XP as the web app in the folder above, with timers that ring while the phone is locked. The web app is separate and is not changed by anything here.

## Try it on your phone

You need [Node 22 or later](https://nodejs.org) and the free **Expo Go** app on your phone. From this folder:

```bash
npm install
```

```bash
npx expo start
```

Scan the code with the camera (iPhone) or with Expo Go (Android). Phone and computer must be on the same Wi-Fi. Expo Go is for looking around: the timer's own sound, exact alarms and the app icon only work in a real build.

## Make a real build

[EAS](https://docs.expo.dev/build/introduction/) builds in the cloud, so you don't need a Mac. It needs a free Expo account. `preview` gives you a file or link to install directly, and `production` is what the stores take.

```bash
npx eas-cli build --profile preview --platform android
```

An iPhone build also needs a paid Apple Developer account.

**Before the first store upload**, check `com.coffeeghor.app` in `app.json` (`ios.bundleIdentifier` and `android.package`). It can never change after that.

## Where things are

| Folder | What it holds |
|---|---|
| `src/core` | Recipes, amounts, advice, XP and the saved state. Plain TypeScript, no React |
| `src/app` | The screens, one file per address |
| `src/features` | The parts each screen is made of |
| `src/ui`, `src/theme` | Buttons, rows, type and colours. The rules are in [DESIGN.md](DESIGN.md) |
| `src/scenes`, `src/drinks`, `src/brand` | The kitchen scenes, the cups, the mark and the badges |
| `src/timer` | Timers and their alerts |

Progress moves between the web app and this one with the progress code, in both directions.

## Checks

```bash
npm run typecheck
```

```bash
npm test
```

`npm test` runs the recipe engine against the web app's `app.js` and fails if one amount, step or word differs. If you change a recipe, change it in both places.

`tests/e2e/flows.js` walks every drink and every journey in a browser. Its first lines say how to run it.

Icons are drawn from `src/brand/art.ts`. After changing it, run `node scripts/icons.js` instead of editing the images.
