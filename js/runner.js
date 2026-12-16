// buildRunner — an animated animal humanoid drawn from vector shapes:
// head, torso, arms and legs, plus species features (ears, tail, snout, frog
// eyes). Two animation states: running (limbs swinging, body bob, tail wag)
// and jumping (legs cycling, arms raised). Used for the character-select
// previews and for the runner in the dash scene.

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

  // Tail (behind everything) — frogs don't have one
  let tail = null;
  if (palette.animal !== "frog") {
    tail = add(
      scene.add
        .rectangle(0, 0, 6, 18, shadeColor(palette.body, -20))
        .setOrigin(0.5, 1),
      -4, 20
    );
    tail.angle = 40;
  }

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
  add(scene.add.ellipse(0, 0, 8, 14, palette.accent), 0, 18);
  parts.armBack = add(
    scene.add.rectangle(0, 0, 6, 18, shadeColor(palette.accent, -20))
      .setOrigin(0.5, 0.08),
    -7, 8
  );
  parts.head = add(scene.add.circle(0, 0, 9, palette.accent), 0, -6);

  addAnimalFeatures(scene, add, parts, palette);

  parts.armFront = add(
    scene.add.rectangle(0, 0, 6, 18, palette.accent).setOrigin(0.5, 0.08),
    7, 8
  );

  const outer = scene.add.container(0, 0, [body]);
  outer.setScale(scale);

  const runTweens = [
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
  if (tail) {
    runTweens.push(
      scene.tweens.add({
        targets: tail,
        angle: { from: 32, to: 48 },
        duration: 220, yoyo: true, repeat: -1,
      })
    );
  }

  let jumpTweens = [];

  function setRunning(running) {
    if (running) {
      jumpTweens.forEach((tween) => tween.stop());
      jumpTweens = [];
      parts.legFront.angle = 0;
      parts.legBack.angle = 0;
      parts.armFront.angle = 0;
      parts.armBack.angle = 0;
      runTweens.forEach((tween) => tween.resume());
    } else {
      runTweens.forEach((tween) => tween.pause());
      jumpTweens = [
        scene.tweens.add({
          targets: [parts.legFront, parts.legBack],
          angle: { from: -50, to: 50 },
          duration: 220, yoyo: true, repeat: -1,
        }),
        scene.tweens.add({
          targets: [parts.armFront, parts.armBack],
          angle: -110,
          duration: 150,
        }),
      ];
    }
  }

  return { container: outer, setRunning };
}

function addAnimalFeatures(scene, add, parts, palette) {
  const dark = shadeColor(palette.body, -25);
  if (palette.animal === "fox" || palette.animal === "cat") {
    add(scene.add.triangle(0, 0, 0, 14, 7, 0, 14, 14, dark), -6, -12);
    add(scene.add.triangle(0, 0, 0, 14, 7, 0, 14, 14, dark), 6, -12);
    add(scene.add.circle(0, 0, 3, palette.body), 7, -3);
  }
  if (palette.animal === "fox") {
    add(scene.add.circle(0, 0, 1.5, 0x333333), 9, -4);
  }
  if (palette.animal === "frog") {
    add(scene.add.circle(0, 0, 4.5, 0xffffff), -4, -13);
    add(scene.add.circle(0, 0, 4.5, 0xffffff), 4, -13);
    add(scene.add.circle(0, 0, 2, 0x333333), -4.5, -13.5);
    add(scene.add.circle(0, 0, 2, 0x333333), 4.5, -13.5);
  }
  if (palette.animal === "cat") {
    add(scene.add.circle(0, 0, 1.5, 0x333333), 8, -8);
  }
  if (palette.animal === "monkey") {
    add(scene.add.circle(0, 0, 5, dark), -10, -6);
    add(scene.add.circle(0, 0, 5, dark), 10, -6);
    add(scene.add.ellipse(0, 0, 6, 5, palette.body), 6, -2);
  }
  if (palette.animal !== "frog") {
    add(scene.add.circle(0, 0, 2, 0x333333), 5, -7);
  }
}
