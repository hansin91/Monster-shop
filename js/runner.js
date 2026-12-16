// buildRunner — a small animated humanoid made of vector shapes:
// head, torso, two swinging arms and legs, with a body bob. Used both for
// the character-select previews and for the runner in the dash scene.

function shadeColor(color, percent) {
  const c = Phaser.Display.Color.IntegerToColor(color);
  const channel = (v) =>
    Phaser.Math.Clamp(Math.round(v * (1 + percent / 100)), 0, 255);
  return Phaser.Display.Color.GetColor(
    channel(c.red), channel(c.green), channel(c.blue)
  );
}

function buildRunner(scene, palette, scale = 1) {
  const body = scene.add.container(0, 0);
  const parts = {};
  const add = (obj, x, y) => {
    obj.setPosition(x, y);
    body.add(obj);
    return obj;
  };

  parts.legBack = add(
    scene.add.rectangle(0, 0, 8, 22, shadeColor(palette.body, -20))
      .setOrigin(0.5, 0),
    -2, 30
  );
  parts.legFront = add(
    scene.add.rectangle(0, 0, 8, 22, palette.body).setOrigin(0.5, 0),
    2, 30
  );
  parts.torso = add(
    scene.add.rectangle(0, 0, 14, 26, palette.body).setOrigin(0.5, 1),
    0, 30
  );
  parts.armBack = add(
    scene.add.rectangle(0, 0, 6, 18, shadeColor(palette.accent, -20))
      .setOrigin(0.5, 0.08),
    -7, 8
  );
  parts.armFront = add(
    scene.add.rectangle(0, 0, 6, 18, palette.accent).setOrigin(0.5, 0.08),
    7, 8
  );
  parts.head = add(scene.add.circle(0, 0, 9, palette.accent), 0, -6);
  parts.eye = add(scene.add.circle(0, 0, 2, 0x333333), 5, -7);

  const outer = scene.add.container(0, 0, [body]);
  outer.setScale(scale);

  const tweens = [
    scene.tweens.add({
      targets: parts.legFront,
      angle: { from: 35, to: -35 },
      duration: 180, yoyo: true, repeat: -1,
    }),
    scene.tweens.add({
      targets: parts.legBack,
      angle: { from: -35, to: 35 },
      duration: 180, yoyo: true, repeat: -1,
    }),
    scene.tweens.add({
      targets: parts.armFront,
      angle: { from: -35, to: 35 },
      duration: 180, yoyo: true, repeat: -1,
    }),
    scene.tweens.add({
      targets: parts.armBack,
      angle: { from: 35, to: -35 },
      duration: 180, yoyo: true, repeat: -1,
    }),
    scene.tweens.add({
      targets: body,
      y: { from: 0, to: -3 },
      duration: 180, yoyo: true, repeat: -1,
    }),
  ];

  function setRunning(running) {
    tweens.forEach((tween) => (running ? tween.resume() : tween.pause()));
    if (!running) {
      parts.legFront.angle = 25;
      parts.legBack.angle = -25;
      parts.armFront.angle = -20;
      parts.armBack.angle = 20;
    }
  }

  return { container: outer, setRunning };
}
