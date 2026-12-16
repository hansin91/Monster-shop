# Monster Dash 🏃🍋

A **language + math game collection** for children (ages ~5–7), playable in
**English, French, or German**. Pick a runner character, then choose a game:

- **Monster Dash** — a Pepsiman-style runner: dodge crates by jumping or
  switching lanes, and run through the gate lane with the correct answer
- **Lemonade Stand** — a kid-sized Lemonade-Tycoon-style day loop: buy
  supplies from a spoken shopping list, set your price, serve customers who
  order in the chosen language, and answer "N x price = ?" at the till

Built with [Phaser 3](https://phaser.io) loaded from a CDN — **no install,
no build step**.

## Run it

```bash
npm start
```

Then open http://localhost:8080.

Alternatively, open `index.html` directly in a browser (plain scripts here
work from `file://` too), or serve the folder any other way — the game is
fully static.

## How to play — Monster Dash 🏃

1. Steer with **← / →** or by holding the left/right third of the screen;
   **↑ / Space** or the middle to jump (dust puffs on landing).
2. Dodge the 🧱 crates — crashing lets the monster pull ahead.
3. Question gates span all three lanes; the correct answer is in one lane.
   Questions alternate vocabulary ("Drive to: pomme rouge"), counting
   ("How many? 🍎🍎🍎"), and addition ("3 + 2 = ?"), all spoken in the chosen
   language. First to 10 wins; tap to race again.

## How to play — Lemonade Stand 🍋

1. **Buy supplies**: the shopping list is spoken and written — tap items to
   match it exactly, then BUY (counting + reading).
2. **Set your price**: 1–5 coins per cup.
3. **Serve customers**: each one orders "I want N cups!" in the chosen
   language — tap the cup N times, then SERVE (listening + counting).
4. **Get paid**: answer "N x price = ?" (multiplication) — correct answers
   add coins, wrong ones speak the correction. 3 days to win.

## Languages

All questions, orders, character names, and menus are written and spoken in
the chosen language (browser speech synthesis), with localized templates in
`js/config.js` (`RACE`, `RACE_WORDS`, `CHARACTERS`, `MENU`, `LEMON`).
Adding a language means adding a column to those templates.

## Next steps

- Difficulty ramp per age (question ranges, race length, monster speed)
- More question types (subtraction for change-making, shapes, colors)
- Real art/audio assets, character animations
- COPPA-compliant data handling before any public release
