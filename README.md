# Monster Shop 🧺👾

A combined language + math mini-game for children (ages ~5–7).
Kids play shopkeeper: they **read/hear** a monster's order (language), then
**count and total items** to fill it (math).

Built with [Phaser 3](https://phaser.io) loaded from a CDN — **no install,
no build step**.

## Run it

Open `index.html` in a browser, or serve the folder (needed by some browsers
for ES-module setups; plain scripts here work from `file://` too):

```bash
npx serve .
```

Then open the printed URL (e.g. http://localhost:3000).

## How to play

1. A customer (👾) places an order, spoken aloud and written in the bubble.
2. Drag the right items from the shelf into the basket.
3. Tap **PAY**.
4. Correct → confetti, thanks, next customer. Wrong → the monster repeats the
   order with the key words shown; never a fail state.

## Levels (all data, see `js/config.js`)

| Level | Skill blend |
| ----- | ----------- |
| 1 | Quantity only: "3 apples" (any color) |
| 2 | + attribute word: "3 **red** apples" (green apples as distractors) |
| 3 | + conjunction, two item types: "3 red apples and 2 cakes" |
| 4 | + money: total must equal the 5 coins given |
| 5 | + addition word problem: "5 apples in all" |

## Extending

- **New level**: append an object to `LEVELS` in `js/config.js`.
- **New item**: add `{ id, label, glyph, price }` — no code changes.
- **Solution format**: `solution` is a list of groups; a group
  (`{ ids: [...], count: N }`) matches when the basket's total across those
  item ids equals `N`, and items outside all groups must be absent.

## Next steps

- Drag-and-drop polish, character animations, real art/audio assets
- Parent dashboard / adaptive difficulty
- COPPA-compliant data handling before any public release
