# Soda Dash

An original endless-runner homage to classic "delivery guy" runners: a pixel-art
runner dashes down a city street at dusk, dodging obstacles and grabbing soda cans.
All sprites, sounds and environments are hand-crafted originals — no third-party
or trademarked assets.

## Play

No build step. Open `index.html` in any modern browser, or serve the folder:

```bash
npm start                  # zero-dependency Node server on port 8080
npx serve . -l 8080        # or
python3 -m http.server 8080
```

Then open http://localhost:8080. Any free port works — set `PORT=3000 npm start`
or swap the port in the other commands.

## Controls

| Action       | Keys                    |
|--------------|-------------------------|
| Switch lane  | ← / → (or A / D)        |
| Jump         | ↑ / SPACE (or W)        |
| Slide        | ↓ (or S) — also fast-falls mid-air |
| Mute         | M                       |
| Start/retry  | SPACE / Enter / click   |

On touch devices, on-screen buttons appear automatically.

## Gameplay

- 3 pseudo-depth lanes; obstacles spawn in one or two lanes at once.
- **Crates & cones**: jump them. **Barriers**: slide under. **Trucks**: dodge — too tall to jump.
- Speed ramps from 1.0x to ~2.5x as distance grows.
- Soda cans are worth +50 each, some float in jump arcs.
- 3 hearts; a hit triggers a stumble animation with brief invulnerability.
- Best score persists via `localStorage`.

## Structure

```
index.html        page shell + touch controls
css/style.css     layout, scaling, mobile controls
js/sprites.js     pixel-art sprite definitions + offscreen pre-rendering
js/world.js       parallax dusk-city environment (sky, skylines, storefronts, road)
js/audio.js       procedural WebAudio sound effects (no audio files)
js/game.js        game loop, physics, spawning, collisions, HUD, states
```

## Notes

- The runner sprite is a 16×22 pixel grid with a 4-frame run cycle, plus jump,
  slide, and stumble poses; obstacles and props are defined the same way and
  pre-rendered to offscreen canvases at 3× scale.
- The environment is fully procedural: gradient dusk sky, two parallax skylines
  with lit windows, a storefront strip with awnings and signs, sidewalk cracks,
  and a dashed road — all scrolling at different rates.
