# Coffee Ghor for iPhone and Android: design system

Source of truth for the native app. The interface colours and the heading font are the web app's (`../DESIGN.md`), so both feel like one product. The drawings, the mark and the rim are new here. Values live in `src/theme/tokens.ts`. If you change a token, change it there and run `npm test`: contrast is checked.

## The idea

**Ghor means home, and a moka pot is already built like a house.** The mark is one drawing of both: pitched lid, faceted walls, a door in the base with the light on, a chimney for a knob. The colour is coffee, all the way through: cream paper, espresso brown for anything you press, caramel after dark. The kitchen is made of the same things: a latte wall, a walnut counter, cream enamel with a brown rim, a plain aluminium pot. Blue appears only in the gas flame, water and ice.

It is read by a parent at the stove, a metre away, with wet hands. If a choice makes that harder, it loses.

## Signature: the rim

The brown enamel rim is the only signature element, and it always counts something real.

- **On a plate it is progress.** The timer: how much time has gone. The XP plate: how close the next level is, with what you just earned shown in gold before it settles to brown.
- **On a mug or glass it is history.** Pale: not made yet. Brown: made. Gold: someone gave it five stars.

Rules: at most one plate on a screen. A rim never appears without the words or number that say the same thing. Never use it on buttons, fields, rows, sheets, notices, or as decoration.

## Colour rules

- `primary` espresso (caramel in the dark): actions, the chosen option, a filled rim.
- `reward` gold: XP, stars, the five star rim. Nothing else, and never as text. The one other gold thing is the lit door in the mark.
- `counter` walnut: shelves and counters. Never a button. Errors use `bad`, always with an icon and plain words.
- `ok`, `warn`, `bad`: status text on `bg` or `surface` only.
- Text pairs that are allowed are listed in `tests/contrast.test.mjs`. Do not invent others.

## Type

Young Serif for titles, the timer and numbers, always with lining figures: its default old-style ones dip below the line. Anek Bangla 800 draws only ঘর, because Young Serif has no Bangla letters. Atkinson Hyperlegible Next for everything you read. Both SIL OFL. Numbers that change use tabular figures. Sentence case. No Latin letters styled to look Bangla. Text follows the phone's text size setting: display roles stop at 1.3x, reading roles at 2x, and layouts must survive that.

## Shape

- No shadows, no gradients, no pills, no outlined cards. Things stand on something or sit in a group.
- **Group** (Pantry, Learn, options): `surface` fill, 12 radius, 2pt `line` dividers between rows, rows at least 56 high. This is the default container for dense screens. Never put a group inside a group.
- **Plate**: `surface` fill, 18 radius, 6pt rim. Only for the timer and XP.
- Buttons 60 high, 12 radius. Touch targets at least 48. Gutters 16. Content stops at 640 wide and centres on tablets.

## Screens

- **Make.** Name, streak in words, Today's Special, then Hot, Cold and Frappes as a three way choice, then drinks standing two to a walnut shelf in front of a wall panel, each with name, one line of description and its status in words. At large text sizes it becomes a list.
- **Recipe.** What to choose, what you need, then one big Start button fixed at the bottom.
- **A step.** The kitchen from the very top of the screen, the counter, then enamel with the words. The timer plate stands on the counter front, directly under the pot it belongs to and far from Next. The scene gives up height first, the words scroll second, and Back, Next and the timer never move. Safety text is never shortened.
- **Finish.** The drink, the XP plate, then each person rates their own cup.
- **Pantry and Learn.** Groups. No decoration.

## Illustration

Flat shapes, no outlines, light from the left, one darker sibling for shade. Dark only for solid parts: handle, knob, grate. White enamel always stands in front of a wall. The pot in a scene has the mark's proportions. Badges are simple Bengali motifs (lotus, sun, boat, kalka, fish) in flat enamel paint. Unearned badges are a visible outline and the words "Not yet", never a padlock.

## Motion

Weighty and short, like putting enamel down on stone. Press 120 ms, change 260 ms, arrive 420 ms on `cubic-bezier(.22, 1, .36, 1)`. Nothing bounces. A running timer drives the scene and the rim from the same clock. One authored moment: the finish. With Reduce Motion nothing moves, and the scene, rim and numbers still show the current value.

## Voice

A calm relative standing next to you at the stove. Say what to do, then why. "Four days in a row", then after a gap "Start a new row today", never "You lost your streak". A pot on a flame cannot be paused, so the timer button says Stop. Drink names stay English in both languages. No em dashes, no emoji.

## Needs a human eye before release

- A native Bangla reader checks how ঘর is set, and the Banglish.
- Someone who knows the motifs checks the badges.
- The vertical position of Young Serif and ঘর on a real iPhone and a real Android phone.
