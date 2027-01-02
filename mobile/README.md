# Coffee Ghor for iPhone and Android

The native app: 14 coffees at home with a moka pot, one step at a time. It works out the amounts for your pot and your people, shows a picture of every step, and rings when a step is ready, also while the phone is locked. The steps can be read in English or Banglish. No account, no server, no ads: everything stays on the phone.

It is built with Expo SDK 58, React Native 0.88 and TypeScript. It has the same recipes, amounts, words and XP as the web app in the folder above, and a test holds it to that. The web app is separate, and nothing here changes it. Progress moves between the two with a progress code.

It has two looks, Studio (light) and Ember (dark). They follow the phone, or you choose in Pantry > Settings.

## What has never been tried

**This app has never run on a real phone.** The code and the recipes are tested, and the screens are walked through in a browser. GitHub also builds the iPhone app and walks through it in a simulator, an iPhone 17 Pro with iOS 26, each time the code changes ([`iphone.yml`](../.github/workflows/iphone.yml)). The pictures of each run lie under it in the repository's Actions tab for 14 days. Older versions of iOS, from 16.4 to 18, have not been tried, and nobody has reported opening the Android test file.

So nobody has seen or felt any of this yet:

- alerts and the ring on a locked phone, in silent mode, in Focus or Do Not Disturb, and the permission for them
- exact alarms on Android with battery saving on
- vibration, and the ring in the open app with the mute switch on
- how the glass tab bar, the cup that grows into its recipe and the sheets move under a finger, and Android's Back gesture
- VoiceOver, TalkBack and Bold Text
- how fast pictures load, and how smooth the rising coffee is
- reading it from a metre away, with wet hands

Try the timer first, on a locked phone, before you trust it with a pot on the stove.

## Run it

You need [Node](https://nodejs.org) 22.18 or later in version 22, or 24.3 or later. In this folder:

```bash
npm install
npx expo start
```

Install **Expo Go** on the phone, on the same Wi-Fi, and scan the code: with the camera on iPhone, inside Expo Go on Android. Expo Go is good for looking around. The app's own ring, exact alarms, alerts that come through Focus and the app icon need a real build.

`npm run web` opens a preview in the browser. It has no alerts and no vibration.

## Test it

```bash
npm run typecheck
npm test
```

`npm test` compares `src/core` with the web app's `../app.js` and fails if one amount, step or word differs. It also checks the timer, the steps, saved places, contrast in both looks, and the rules in [DESIGN.md](DESIGN.md) that a computer can check. It can take a minute on a busy computer. There is no linter.

`tests/e2e/flows.js` goes through every drink and every journey in Chromium, on a web export. It needs Playwright, which is not a dependency of this app: install it where Node can find it.

```bash
npx expo export --platform web --output-dir /tmp/coffee-web
node tests/e2e/flows.js /tmp/coffee-web
node tests/e2e/flows.js /tmp/coffee-web "looking at another drink"
```

The last line runs only the flows whose name has those words. `--shots <folder>` saves pictures. `AT_ONCE=2` before the command helps on a slow computer, where flows can fail only because they are late.

## Export it

`npx expo export --platform web --output-dir <folder>` writes the browser preview. With `--platform ios` or `--platform android` it makes the app's code and pictures without building an app. That is a quick way to see that everything can be found.

## Build it for a phone

[EAS](https://docs.expo.dev/build/introduction/) builds in the cloud, so you do not need a Mac. You need a free Expo account. The profiles are in `eas.json`.

| For | Command |
|---|---|
| Android, to try: an APK to install directly | `npx eas-cli@latest build --profile preview --platform android` |
| iPhone, to try: needs a paid Apple Developer account and the phone registered with it | `npx eas-cli@latest build --profile preview --platform ios` |
| A store | `npx eas-cli@latest build --profile production --platform android` or `ios` |

On your own computer, `npx expo run:android` needs Android Studio, and `npx expo run:ios` needs a Mac with Xcode. Both make an `android` or `ios` folder. Those folders are generated and not kept in git: change `app.json` instead.

### On your own iPhone, free

On a Mac with Xcode, Node and CocoaPods, and an Apple account added in Xcode's settings. The iPhone is connected, unlocked, trusts the Mac and has Developer Mode on. The folder must not have a space in its path.

```bash
IPHONE_TEAM=<team id> IPHONE_APP_ID=com.yourname.coffeeghor bash scripts/iphone.sh
```

A free team's signature lasts 7 days. Run it again to renew it: what is saved in the app stays. `app.config.js` takes out push messages and time-sensitive alerts for this build, because a free team cannot sign them. So the timer's alert stays quiet while a Focus is on.

Before the first store upload:

- Check `com.coffeeghor.app` in `app.json`, in two places. It can never change afterwards.
- Run `node scripts/art.mjs --strict`. It fails while a picture is missing or a look is too heavy.
- Go through the list above on a real iPhone and a real Android phone.

## Where things are

| Folder | What it holds |
|---|---|
| `src/core` | Recipes, amounts, steps, advice, XP and the saved state. A copy of the web app's logic, with no React. Do not change it alone |
| `src/app` | The screens, one file per address |
| `src/features` | The parts the screens are made of |
| `src/look` | The two looks, their pictures, the picker in Settings |
| `src/ui`, `src/theme` | Buttons, rows, type, space, corners, movement |
| `src/timer` | The timer, its ring and its alerts |
| `src/store`, `src/lib` | What is saved, moving between screens, vibration, accessibility settings |
| `src/brand` | The mark and the outlines of the badges |
| `assets/art/<look>` | The pictures the app shows |
| `bake` | The scripts that made them. See [bake/README.md](bake/README.md) |
| `tests` | Everything `npm test` runs, and `e2e` |

## Files that a script writes

Do not edit these by hand. Run the script again.

| Script | Reads | Writes |
|---|---|---|
| `node scripts/art.mjs` | `assets/art/<look>`, `assets/look` | `src/look/art.gen.ts`, `src/look/tiles.gen.ts`, `src/look/tiles.gen.web.ts`, `assets/look/<look>-grain@3x.webp`, `assets/look/web` |
| `assets/brand/bake/bake.sh` (needs Blender, see `bake/README.md`) | The moka pot in `assets/brand/bake` | The app icons, splash pictures, Android icon layers and favicon in `assets` |
| `node scripts/icons.js` (needs Playwright) | `src/brand/art.ts` | The Android themed icon, the notification icon, and their drawings in `assets/brand` |
| `python3 scripts/ring.py` | nothing | `assets/sounds/timer_ring.wav` |

Why it looks and behaves as it does is in [DESIGN.md](DESIGN.md). Rules for agents are in [AGENTS.md](AGENTS.md).
