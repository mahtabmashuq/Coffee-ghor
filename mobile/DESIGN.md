# Design

How Coffee Ghor for iPhone and Android looks, moves, sounds and speaks. The numbers live in the code. When this page and the code differ, find out which one is wrong and fix that one.

The person using it is often making coffee for the first time. They stand at a stove with wet hands and read from a metre away. When two ideas compete, the one that helps them wins.

## Two looks

| | Studio | Ember |
|---|---|---|
| Idea | Product photographs on film, terracotta to cream, on a cream page | One warm light in a dark kitchen, seen through a doorway |
| Shows by itself | While the phone is light | While the phone is dark |
| Page | `#F6E8D1` | `#0B0403` |
| What to press | Dark coffee, cream words | Amber, dark words |
| Home | The name stands on the picture, above the cup | The name stands on the page, below the cup |
| Drinks | Cut out, standing on a dark shelf | Each in a lit arch |
| Lists | A small photograph, a thin line between rows | Light on the end of each row that is on |
| Foot of a page | A warm sweep behind the buttons | The page itself |
| Finish | Words under the picture | Words in the foam of the cup, when the drink has pale foam and there is room |

The person chooses in Pantry > Settings: Automatic, Studio or Ember. Automatic follows the phone (`AUTO` in `src/look/looks.ts`). The choice has its own storage key, `coffee-ghor-look`. The saved progress knows nothing about looks. A setting that cannot be read is Automatic. The phone's own parts (status bar, keyboard, alerts, sheets, native bars) follow the look.

Both looks have the same screens, words, sizes and order. Only the traits below differ.

### What a look is made of

`Look` in `src/look/types.ts`:

| Trait | Values | Decides |
|---|---|---|
| `name`, `note` | words | The picker |
| `scheme` | `light`, `dark` | What the phone's own parts wear |
| `palette`, `strong` | colours | Every colour, and the set for Increase Contrast |
| `bar` | colours for light and dark | The tab bar. iPhone's glass turns light or dark by what is behind it, so it needs both |
| `words` | `above`, `below` | Where the name stands on Home |
| `shelf` | `standing`, `arch` | How drinks are shown, and the shape and size of their pictures |
| `rows` | `photo`, `light` | What a row in a list has |
| `foot` | yes or no | The warm sweep behind the buttons |
| `finish` | `under`, `inside` | Where the words stand on Finish |

A component asks for a trait, never for a look by name. `useLook().id` is only for finding pictures.

### Adding a third look

1. Write `src/look/<id>.ts`, shaped like `studio.ts`. Every colour, plus `strong`.
2. Add it to `looks` in `src/look/looks.ts`. The picker shows it from there. With more than two, the choices slide sideways.
3. Make `assets/art/<id>/` with every picture and a `grain.webp`. Without the grain, the next step stops with an error. `art.json` is needed only for the rising coffee and for crops.
4. Run `node scripts/art.mjs`.
5. Add the new file to `COLOURS` in `tests/design.test.mjs`. `tests/contrast.test.mjs` finds the look by itself.
6. If Automatic should use it, change `AUTO`.

The foot sweep, the shelf and the light beside lists are one picture each, tied to the trait and not to the look (`src/look/Backdrop.tsx`). A look that takes `foot: true` gets Studio's terracotta. Give it its own picture, or choose the other value. A new value for a trait needs code wherever that trait is read.

## Light and grain

- One warm key light in every picture. Shadows are brown, never grey or black.
- A picture ends in the page. Its last 60 points fade into the page colour, and the page's grain comes up with it, so there is no edge. In Studio the recipe and the steps are the exception: there the photograph ends in a straight edge, like a print on paper.
- A gradient fades to its own colour, never to another clear one. An iPhone would mix a haze in between.
- On Finish the cup gives up height to a new badge, so the stars always stand above the button.
- Solid buttons are painted: lighter at the top, darker at the foot, with a grain over it (`Paint`).
- The page has a fine grain behind the words (`Grain`). Pictures bring their own, painted in at 3 pixels to a point. Never lay page grain on a picture.
- Cream words on a picture need a calm, dark place in it, or a veil. A round button on a picture always has the veil.

## Colour roles

Use `usePalette()`. It gives the stronger set by itself when the phone asks for more contrast. Colours are written in `src/look/<id>.ts` and `src/theme/`, nowhere else.

| Role | For |
|---|---|
| `bg` | The page, and the foot of every picture |
| `surface` | What lies on the page: sheets, the reward card, the tab bar on Android |
| `ink`, `muted` | Words, and quieter words |
| `dim` | Large words waiting to be chosen, such as Cold while Hot is open. Never small |
| `off` | Words on something that is switched off |
| `primary`, `primaryTop`, `primaryLow`, `onPrimary` | What to press |
| `soft`, `softOver` | Quiet controls: on the page, and on the sweep at its foot |
| `chosen`, `chosenTop`, `onChosen` | The chosen one of several |
| `accent` | XP, a switch that is on, words not to miss. Safe as text |
| `offFill`, `offKnob`, `onKnob` | Switches |
| `hair`, `line` | Thin lines |
| `rimOff` | Edges that must be seen: empty star, empty tick box, switch that is off |
| `reward`, `rewardTop`, `onReward`, `starOff` | Stars. Never as small text |
| `rimTrack`, `barLow`, `barHigh` | The line that fills |
| `ok`, `warn`, `bad`, `okSoft`, `badSoft` | Right, careful, wrong. Always with an icon and words |
| `onArt`, `onArtQuiet`, `veil` | Words and round buttons on a picture. Dark veil and cream in both looks |
| `pressed`, `scrim`, `lift`, `lit` | A finger's mark, the shade behind a card, a shadow, the lit door in the mark |

`src/theme/kitchen.ts` holds the paints for the drawn mark and the old badge shapes.

## Type

Young Serif speaks: names, titles, amounts, times. Atkinson Hyperlegible Next explains: it keeps letters apart that look alike. Anek Bangla is only for ঘর in the wordmark. Banglish steps are in Latin letters.

| Role | Size and line | For |
|---|---|---|
| `hero` | 50 / 60 | A page's name |
| `figure` | 52 / 62 | XP, and a timer that is not the point of the page |
| `amount` | 32 / 39 | A number to read across the counter |
| `title` | 28 / 36 | A title on the page |
| `section` | 23 / 30 | A part of a page |
| `step` | 19.5 / 27.5 | What to do now |
| `button` | 19 / 24 bold | Buttons |
| `row` | 18.5 / 24 semibold | The name of a row |
| `body`, `strong` | 17 / 24 | Reading |
| `small`, `smallStrong` | 15 / 20 | Notes. Nothing in a page is smaller |

- Use `<Txt type>`. A name or a time that fills its width uses `<Display>` or `<Figure>`: they pick the size from the width (`fit()` in `src/theme/measure.ts`).
- Every drink's name fits a 320 point phone at 34 or larger, in at most two lines. The timer is up to 112 points, and a time like 2:49 is at least 104 on a 390 point phone.
- The clock gives way to the words: at most 64 or 88 points when they need the room. On an upright tablet it goes up to 140 and the step text is 26 (`roomy` in `src/features/cook/layout.ts`).
- Young Serif needs a line height of at least 1.19 times its size, or iPhone cuts the top off some letters.
- Numbers that change have digits of equal width, so nothing shakes.

## Shape and space

- Controls are capsules at one line: button radius 30, height 60. A button of two lines stays a rounded block.
- A sheet is `surface`, one shade lighter than the page. In Ember the page behind it is so dark that a sheet of the same colour has no edge.
- There are no cards. Nothing around content has a corner, because nothing is around content. Things that float have one: a sheet, the reward card, a toast, a field.
- A corner inside a corner is the outer one minus the gap.
- Always `corner(radius.x)` from `src/theme/shape.ts`, never a bare `borderRadius`. It asks iPhone for the continuous curve. A sheet and an arch are the exceptions.
- Gaps come from `space`: 2, 4, 8, 12, 16, 24, 36, 56. The page has 20 at each side and is at most 640 wide.
- A row is at least 68 high. Anything to touch is at least 48.

## Movement

- One curve, `out`, in `src/theme/motion.ts`. Springs are critically damped. Nothing bounces.
- Press 90 ms, a change 260, something arriving 420, one picture into another 520, a moment such as Finish 700.
- A picture comes in only when it is decoded, so nothing flashes.
- While brewing, the coffee in the pot rises with the timer in 24 levels. Other timed steps turn slowly into their end picture. The picture tells the truth about the time, and it is never the only thing that does.
- When time is up, colour crosses the timer panel, and the light breathes until someone touches the phone.
- The buttons of a step wait 400 ms after it arrives, so a double tap cannot skip a step. Swipes do not wait.
- Changing the look dissolves the whole app.
- Reduce Motion: things change at once, or by colour. Read it with `useStill()`.

## Timer, sound and touch

- A timer is the time it ends, not a count, so a locked phone or a closed app cannot make it wrong. There is one at a time. It is never stopped by the app: a person stops it, or it is forgotten ten minutes after it ended.
- A timer belongs to its drink, its step and its pot, and keeps the name it started with. The second pot has a timer of its own. So has a drink that is started over: the old timer runs on beside the new Start, also past Finish.
- A running timer is at the top of every page (`LiveTimer`), and comes before the special on small screens and with large text. The time is up message stays for as long as the phone rings.
- The ring is `assets/sounds/timer_ring.wav`, 11.4 seconds. In the open app it plays every 12 seconds, at most 5 times, until any touch. On a locked phone there is one alert, and one more 45 seconds later.
- On Android the alert itself rings, on the alarm channel, also while the app is open. The app plays its own sound only when that alert is missing or may be late.
- The ring in the open app plays with the iPhone's mute switch on, and turns other sound down. That is meant: the pot is on a flame.
- Permission for alerts is asked the first time a timer starts, when the reason is plain. If alerts are off, the app says so.
- Touch has names for what happened, in `src/lib/feel.ts`: `select`, `press`, `start`, `stop`, `success`, `warn`, `error`. Opening a page and going back are silent.
- The screen stays on during steps.
- One move between screens at a time, 450 ms apart. Finish waits a little longer, so a double tap on Next cannot end a recipe.

## Words

- Calm, like a relative who makes good coffee. Say what to do, then why if it helps.
- Sentence case. Short sentences. One thing to do at a time.
- Recipe, step and advice words come from `src/core` and are never rewritten in a screen. Safety words are never shortened, hidden or put behind a tap.
- An error says what happened and what to do next. Nobody is blamed.
- A button says what it does: Start making, Finish, Reset settings.
- No long dashes, no emoji. A test checks this in `src`.
- Steps can be read in English or Banglish, with a switch on the picture.

## What belongs to the phone

The rule: where the phone has its own part and people already know it with their hands, use that. Where the look carries the meaning, draw it. Every iPhone path has something that works on Android and in a browser.

**iPhone**

| Part | Why |
|---|---|
| Native tab bar, glass from iOS 26, never shrinking | A small bar is hard to hit from a metre away with wet hands |
| Native bar with Back on plain pages: Settings, Equipment, a topic, a quiz (`NATIVE_BAR` in `src/ui/nativeHeader.ts`) | The way back is where it always is. Pages with a picture at the top have round buttons on it instead |
| A cup grows into its recipe (`CUP_ZOOM` in `src/lib/nav.ts`) | Shows where you went. Off with Reduce Motion |
| SF Symbols for common signs, the system's switch, form sheets with the system's corner | Known at a glance, and they follow the phone's settings |
| The timer in the tab bar on iPhone with iOS 26 (`TIMER_IN_BAR` in `src/features/LiveTimer.tsx`) | Always in reach while you look around |
| Time Sensitive alerts | They come through Focus when the person allows it |
| No swipe back on a step, Finish or the first run | A wet thumb must not lose the recipe |

**Android**

| Part | Why |
|---|---|
| Native tab bar with Material icons | The same reason as above |
| Exact alarms, and a channel that counts as an alarm (`timers-alarm`) | Rings on time and in silent mode |
| The Back button and gesture go one step back in a recipe. A swipe between steps leaves the 24 points at each edge to it | Back must never throw a recipe away |
| Ripple on rows, Android's own vibration words | What a finger expects there |
| Our own header and sheet grabber | So that they wear the look |

A browser is a preview for work and tests. It has no alerts and no vibration.

## Pictures

Every large picture is a 3D render, made on a computer beforehand (see [bake/README.md](bake/README.md)). The app only crops it, fades its foot and dissolves it.

**They must be true.** A picture of a step shows what `src/core/steps.ts` tells people to do at that step. Read the step before you make or change its picture. People copy what they see:

- Kettle: hot water, just before it boils.
- Ground coffee: like table salt.
- Water: just below the safety valve. The valve is never covered.
- Basket: level and loose, with a clean rim. Never pressed.
- On the heat: screwed tight, lid open.
- Brewing: a slow stream the colour of honey.
- Cooling: the base under cold water.
- Milk: steaming with small bubbles at the edge, not boiling. Only Café au Lait boils it, once.
- Whipping: thick enough to hold on a spoon turned upside down.
- `serve` shows the drink's own recipe picture. Cups, foam, ice and toppings match the recipe.

**Names, sizes and weights.** Files are `assets/art/<look>/<name>.webp`, sRGB, 3 pixels to a point.

| Name | Points | At most |
|---|---|---|
| `home-<drink>` | 390 x 560 | 170 KB |
| `recipe-<drink>` | 390 x 440 | 170 KB |
| `finish-foam`, `-crema`, `-iced`, `-frappe` | 390 x 500 | 170 KB |
| `scene-<step>`, and `-end` for the timed ones | 390 x 430 | 170 KB |
| `brew-00` to `brew-23` | the rectangle in `art.json` | 50 KB |
| `cup-<drink>` | 120 x 160 standing, 112 x 146 in an arch | 25 KB |
| `ing-<thing>` | 56 x 56 | 25 KB |
| `badge-<badge>` | 120 x 120 in Studio, 112 x 146 in Ember | 28 KB |
| `pantry`, `learn`, `level`, `size-table` | 390 x 300 | 170 KB |
| `size-pot`, `size-jug`, `size-cup` | 200 x 240, cut out | 60 KB |

One look weighs at most 11 MB. `scripts/art.mjs` holds the exact list and checks it.

**Room for words**

- Step: what matters stays within 45 to 345 across and 110 to 400 down. Buttons stand on the top 100.
- Home, `words: "above"`: the top 210 points are calm and dark enough for cream words, with the cup below. `words: "below"`: the cup stands between 75 and 430.
- Finish: with `finish: "inside"` the words are dark and stand in the cup, so the foam there is pale and even.
- Pantry and Learn: the words are at the left and low, so the things stand at the right.
- Every large picture ends in the look's page colour.
- Pictures are cropped on small phones and tablets. What must stay in view is `focus` in `art.json`, from 0 to 1.

Until a picture is there, `scripts/art.mjs` borrows a neighbour from the same look. An end picture, a brew level and an ingredient are never borrowed: the wrong one would say something untrue.

## What everyone can count on

- Words reach 4.5 to 1 against what they lie on. Large words and shapes that mean something reach 3 to 1. With more contrast switched on, ink, quiet words and accent reach 7 to 1 on the page. `tests/contrast.test.mjs` checks every look.
- Text grows with the phone's setting. Reading text and buttons grow to 2 times. Names, titles and numbers stop between 1.3 and 1.7, because it is large already. Layouts stack when words need the width.
- On a step, the picture gives up its room first. Then the words scroll. The timer, Back and Next stay where they are.
- On the brew step, the sentence about taking the pot off the heat can always be read without scrolling. If the step does not fit, the clock and the picture shrink, and then that whole sentence stands under the clock as well. Safety words are never shortened.
- A down arrow shows that there is more to read.
- On the first page the picture gives way to the words and the language switch. It is drawn smaller, not cut.
- After a move, a screen reader goes to the title of the step.
- Everything to touch is at least 48 points and has a name for a screen reader. Pictures are silent when the words beside them say the same.
- Colour is never the only sign. There is a word, an icon or a shape too.
- A bar that fills always has the number in words next to it.
- The timer is spoken: started, one minute, ten seconds, time is up. With VoiceOver, a two finger double tap starts it and never stops it.
- Bold Text (iPhone), Increase Contrast and Reduce Motion are followed while the app is open (`src/lib/access.ts`). Reduce Transparency is read there too, but nothing uses it yet, so it is not promised.

## Never

- Change `src/core`, or the shape of the saved data, for a design reason.
- Shorten a safety word, or let a picture contradict a step.
- Stop a timer without being asked.
- Change the steps or amounts of a drink that is part way without a yes. Advice waits until that drink is finished. Started over, it keeps the amounts its page showed. The page of any other drink shows the advice already: what a page shows is what is started. After three hours it starts from the top.
- A card around content. A bounce. A grey shadow.
- A colour, a size of type or a gap typed into a component. `tests/design.test.mjs` fails on them.
- `if (look is Ember)` in a component. Ask for the trait.
- Small words on a bare picture.
- A long dash or an emoji.
