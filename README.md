# Play Labs 🔢🪙🔤➕

A **PhET-inspired set of free-play learning labs** for children (ages ~5–7),
playable in **English, French, or German** — with a globe button that
switches language instantly, even mid-activity. Four labs, no scores to
lose, no economy: pure exploration with immediate visual feedback.

Built with [Phaser 3](https://phaser.io) loaded from a CDN — **no install,
no build step**.

## The labs

| Lab | What the child does | Inspired by |
|-----|--------------------|-------------|
| 🔢 **Counting** | Tap scattered objects; each one hops into a parade line while the count is spoken and shown as numeral + word | *Number Play*-style quantity exploration |
| 🪙 **Money** | Build a target amount by dropping 1/2/5 coins into a jar; overshooting gently resets the visible pile | *Unit Rates*-style money sense |
| 🔤 **Words** | Match a big picture to its word in the chosen language; tap the picture anytime to hear the word again | PhET-style instant language switching |
| ➕ **Adding** | Two emoji groups slide together and count themselves when the right sum is picked — "3 + 2" becomes one visible pile of 5 | *Make the invisible visible* |

## Run it

```bash
npm start
```

Then open http://localhost:8080.

## Design notes

- **Free exploration first**: every lab starts immediately, no instructions
  to read — feedback comes from tapping.
- **Concrete before abstract**: numbers, coins, words and sums are always
  shown as tappable objects, not just symbols.
- **Implicit scaffolding**: wrong answers wobble or reset visibly; right
  answers celebrate and advance. Nothing is told in text.
- **Instant EN ⇄ FR ⇄ DE switching** from the 🌐 globe in every lab; all
  labels, prompts and spoken words re-render in the new language.
- **Kid-safe**: no accounts, no ads, no external requests beyond the Phaser
  CDN; speech is generated locally by the browser's speech synthesis.
