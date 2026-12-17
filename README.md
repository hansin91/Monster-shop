# Soda Dash GP

An original pseudo-3D arcade racer in the spirit of 16-bit classics like
OutRun: hold the gas down a curving, hilly coastal highway at dusk, thread
through traffic, and beat the checkpoint clock. All sprites, sounds and
environments are hand-crafted originals — no third-party assets.

## Play

No build step. Open `index.html` in any modern browser, or serve the folder:

```bash
npm start                  # zero-dependency Node server on port 8080
npx serve . -l 8080        # or
python3 -m http.server 8080
```

Then open http://localhost:8080 (`PORT=3000 npm start` for another port).

## Controls

| Action  | Keys                    |
|---------|-------------------------|
| Steer   | ← / → (or A / D)        |
| Gas     | ↑ / W (hold)            |
| Brake   | ↓ / S                   |
| Mute    | M                       |
| Start   | SPACE / Enter / click   |

On touch devices, on-screen GAS / BRAKE / steer buttons appear automatically.

## Gameplay

- Pseudo-3D road: projected segments with curves, hills, rumble strips,
  lane lines and distance fog blending into a sunset haze.
- Curves pull the car outward (centrifugal force) — steer into them.
- Off-road driving is bumpy and slows you to a quarter of top speed.
- 24 traffic cars in three colors share the road; rear-ending one cuts
  your speed and shakes the screen.
- Checkpoint timer: 70 seconds to start, +25s at each of the two
  checkpoints per lap, announced with a rising chiptune fanfare; the run
  ends when the clock hits zero.
- Score accrues with speed and distance; best score persists.
- Original chiptune soundtrack: an upbeat four-bar driving loop under the
  gameplay plus the checkpoint fanfare, all synthesized live in WebAudio.

## Structure

```
index.html        page shell + touch controls
css/style.css     layout, scaling, mobile controls
js/sprites.js     pixel-art cars (steer poses + traffic tints), palms, billboards
js/world.js       dusk sky, sun, clouds, parallax mountain ridges, vignette
js/road.js        pseudo-3D road engine: track build, projection, rendering, fog
js/audio.js       procedural WebAudio effects, engine hum, chiptune music + fanfare
js/game.js        game loop, driving physics, traffic, checkpoints, HUD
server.js         zero-dependency static file server (npm start)
```

## How the road works

The track is a list of ~1,700 segments (200 world units each) with a per-
segment curve value and elevation. Each frame the engine projects the next
300 segments from the camera (height 1000, ~100° FOV) into screen space,
accumulating curve offsets so the road bends into the distance, tracks the
highest drawn scanline to clip hills, and fades far segments into haze.
Roadside sprites and traffic are drawn far-to-near with the same projection,
scaled by distance and clipped against the road. It's the classic pseudo-3D
arcade technique, implemented from scratch with original art.
