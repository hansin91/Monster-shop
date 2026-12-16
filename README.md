# Monster Rally 🏎️👾

A language + math **racing game** for children (ages ~5–7), playable in
**English, French, or German**. The player's car races the monster: questions
are spoken and written in the chosen language, and two answer gates come down
the road — steer through the correct one.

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
2. Steer with **← / →** or by holding the left/right half of the screen.
3. Questions alternate three types, all spoken aloud:
   - **Vocabulary**: "Drive to: pomme rouge" → pick 🍎 or 🍏
   - **Counting**: "How many? 🍎🍎🍎" → pick 3 or 4
   - **Addition**: "3 + 2 = ?" → pick 5 or 6
4. Correct gate → speed boost. Wrong gate → the monster pulls ahead and hears
   the right answer. First to 10 wins; tap to race again.

## Languages

Orders and questions are written and spoken in the chosen language (browser
speech synthesis), with localized question templates in `js/config.js`.
Adding a language means adding a column to the `RACE` templates and
`RACE_WORDS` labels.

## Next steps

- Difficulty ramp per age (question ranges, race length, monster speed)
- More question types (subtraction for change-making, shapes, colors)
- Real art/audio assets, character animations
- COPPA-compliant data handling before any public release
