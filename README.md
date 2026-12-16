# Lemonade Tycoon 🍋

A kid-sized **business simulation** inspired by the classic lemonade-stand
tycoon games, for children (ages ~5–7), playable in **English, French, or
German**. Run your lemonade stand over 5 days: buy supplies from a spoken
shopping list, set your price against the weather, serve customers who order
in the chosen language, answer multiplication quizzes at the till, upgrade
your stand, and progress from the suburbs to the stadium.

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

## How to play

1. Pick a language: English 🇬🇧 / Français 🇫🇷 / Deutsch 🇩🇪 (🌐 switches later).
2. Pick your shopkeeper: 🐕 Dog / 🐈 Cat / 🐒 Monkey / 🐇 Rabbit (name spoken).
3. Each day:
   - **Buy supplies**: the shopping list is spoken and written — tap items to
     match it exactly, then BUY (counting + reading).
   - **Check the weather**: ☀️ sunny = more customers and higher prices OK,
     🌧️ rain = fewer customers — keep prices low (business strategy).
   - **Set your price**: 1–5 coins per cup.
   - **Serve customers**: each one orders "I want N cups!" in the chosen
     language — tap the cup N times, then SERVE (listening + counting).
   - **Get paid**: answer "N x price = ?" (multiplication) — correct answers
     add coins, wrong ones speak the correction.
   - **Upgrade**: spend 15 coins between days for more customers.
4. 5 days: Suburbs → City → Stadium. Famous at the stadium = you win! 🏆

## Languages

All lists, orders, weather hints, and menus are written and spoken in the
chosen language (browser speech synthesis), with localized templates in
`js/config.js` (`LEMON`, `LEMON_ITEMS`, `CHARACTERS`, `WEATHERS`,
`LOCATIONS`). Adding a language means adding a column to those templates.

## Next steps

- Recipe mixing (lemons/sugar ratio affects customer mood — real tycoon depth)
- Change-making for subtraction practice
- Sound effects and background music
- COPPA-compliant data handling before any public release
