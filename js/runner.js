// buildRunner — a full-body emoji runner (platform-drawn art, so it always
// looks good) with a simple, readable animation: bobbing and tilting while
// running, stretching on takeoff, squashing on landing. Same API as the old
// vector runner: returns { container, setRunning }.

function buildRunner(scene, character, scale = 1) {
  const outer = scene.add.container(0, 0);
  const sprite = scene.add
    .text(0, 0, character.glyph, { fontSize: "64px" })
    .setOrigin(0.5, 1);
  outer.add(sprite);
  outer.setScale(scale);

  const runTweens = [
    scene.tweens.add({
      targets: sprite,
      y: { from: 0, to: -6 },
      duration: 160, yoyo: true, repeat: -1,
    }),
    scene.tweens.add({
      targets: sprite,
      angle: { from: -6, to: 6 },
      duration: 320, yoyo: true, repeat: -1,
    }),
  ];

  let jumpTween = null;

  function setRunning(running) {
    if (running) {
      if (jumpTween) {
        jumpTween.stop();
        jumpTween = null;
      }
      sprite.angle = 0;
      sprite.y = 0;
      scene.tweens.add({
        targets: sprite,
        scaleY: { from: 0.85, to: 1 },
        scaleX: { from: 1.12, to: 1 },
        duration: 140,
      });
      runTweens.forEach((tween) => tween.resume());
    } else {
      runTweens.forEach((tween) => tween.pause());
      sprite.angle = 0;
      sprite.y = 0;
      jumpTween = scene.tweens.add({
        targets: sprite,
        scaleX: { from: 1, to: 0.9 },
        scaleY: { from: 1, to: 1.14 },
        duration: 150,
      });
    }
  }

  return { container: outer, setRunning };
}
