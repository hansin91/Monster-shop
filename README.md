# Monster Dash 🦊👾

A Pepsiman-style **language + math runner** for children (ages ~5–7),
playable in **English, French, or German**. Pick a runner character, then dash
down a 3-lane road: dodge crates by jumping or switching lanes, and run
through the gate lane with the correct answer.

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
2. Pick your runner: 🐕 Dog / 🐈 Cat / 🐒 Monkey / 🐇 Rabbit — full-body
   characters with a bobbing run and squash-and-stretch jumps (name spoken
   aloud).
3. The character runs automatically. Controls:
   - **← / →** or tap the left/right third of the screen → switch lane
   - **↑ / Space** or tap the middle of the screen → jump
4. Dodge the 🧱 crates — crashing lets the monster pull ahead.
5. Question gates span all three lanes; the correct answer is in one lane.
   Questions alternate vocabulary ("Drive to: pomme rouge"), counting
   ("How many? 🍎🍎🍎"), and addition ("3 + 2 = ?"), all spoken in the chosen
   language. Correct lane → speed boost; wrong lane → the monster gains and
   hears the right answer. First to 10 wins; tap to race again.

## Languages

Questions and character names are written and spoken in the chosen language
(browser speech synthesis), with localized templates in `js/config.js`
(`RACE`, `RACE_WORDS`, `CHARACTERS`). Adding a language means adding a column
to those templates.

## Next steps

- Difficulty ramp per age (question ranges, race length, monster speed)
- More question types (subtraction for change-making, shapes, colors)
- Real art/audio assets, character animations
- COPPA-compliant data handling before any public release
