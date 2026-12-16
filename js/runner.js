// buildRunner — chibi animal runner drawn from vector shapes with outlines.
// Big head, compact body, jointed limbs (feet and hands follow the swing),
// and species features per animal. Two animation states: running (limbs
// counter-swinging, body bob, tail wag, head tilt) and jumping (legs cycling,
// arms raised). Used for the character-select previews and the dash runner.

function shadeColor(color, percent) {
  const c = Phaser.Display.Color.IntegerToColor(color);
  const channel = (v) =>
    Phaser.Math.Clamp(Math.round(v * (1 + percent / 100)), 0, 255);
  return Phaser.Display.Color.GetColor(
    channel(c.red), channel(c.green), channel(c.blue)
  );
}

function buildRunner(scene, palette, scale = 1) {
  const outline = shadeColor(palette.body, -45);
  const dark = shadeColor(palette.body, -25);
  const light = shadeColor(palette.accent, 15);

  const body = scene.add.container(0, 0);
  const parts = {};
  const add = (obj, x, y) => {
    obj.setPosition(x, y);
    body.add(obj);
    return obj;
  };

  // Jointed limb: container pivots at the joint; segment + foot/hand children
  // rotate with it.
  function makeLimb(w, h, color, atX, atY) {
    const limb = scene.add.container(atX, atY);
    limb.add(
      scene.add.rectangle(0, 0, w, h, color).setOrigin(0.5, 0)
        .setStrokeStyle(2, outline)
    );
    limb.add(
      scene.add.ellipse(0, h - 1, w + 5, 7, light)
        .setStrokeStyle(2, outline)
    );
    body.add(limb);
    return limb;
  }

  // Tail (behind everything) — frogs don't have one
  let tail = null;
  if (palette.animal !== "frog") {
    tail = add(
      scene.add.rectangle(0, 0, 7, 20, dark).setOrigin(0.5, 1)
        .setStrokeStyle(2, outline),
      -6, 22
    );
    tail.angle = 38;
  }

  parts.legBack = makeLimb(8, 20, dark, -3, 28);
  parts.legFront = makeLimb(8, 20, palette.body, 3, 28);

  parts.torso = add(
    scene.add.ellipse(0, 0, 24, 32, palette.body).setStrokeStyle(2, outline),
    0, 14
  );
  add(
    scene.add.ellipse(0, 0, 12, 18, palette.accent),
    2, 18
  );

  parts.armBack = makeLimb(6, 15, shadeColor(palette.accent, -20), -9, 6);
  parts.armFront = makeLimb(6, 15, palette.accent, 9, 6);

  // Head (own container so it can tilt while running)
  const head = scene.add.container(0, -14);
  const headAdd = (obj, x, y) => {
    obj.setPosition(x, y);
    head.add(obj);
    return obj;
  };
  headAdd(
    scene.add.circle(0, 0, 13, palette.accent).setStrokeStyle(2, outline),
    0, 0
  );
  addAnimalFace(scene, headAdd, palette, outline);

  body.add(head);
  parts.head = head;

  const outer = scene.add.container(0, 0, [body]);
  outer.setScale(scale);

  const runTweens = [
    scene.tweens.add({
      targets: parts.legFront,
      angle: { from: 40, to: -40 },
      duration: 180, yoyo: true, repeat: -1,
    }),
    scene.tweens.add({
      targets: parts.legBack,
      angle: { from: -40, to: 40 },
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
    scene.tweens.add({
      targets: head,
      angle: { from: 3, to: -3 },
      duration: 360, yoyo: true, repeat: -1,
    }),
  ];
  if (tail) {
    runTweens.push(
      scene.tweens.add({
        targets: tail,
        angle: { from: 30, to: 46 },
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
          angle: { from: -55, to: 55 },
          duration: 220, yoyo: true, repeat: -1,
        }),
        scene.tweens.add({
          targets: [parts.armFront, parts.armBack],
          angle: -120,
          duration: 150,
        }),
      ];
    }
  }

  return { container: outer, setRunning };
}

function addAnimalFace(scene, headAdd, palette, outline) {
  const dark = shadeColor(palette.body, -30);

  if (palette.animal === "fox") {
    headAdd(scene.add.triangle(0, 0, 0, 16, 8, 0, 16, 16, dark)
      .setStrokeStyle(2, outline), -8, -10).angle = -15;
    headAdd(scene.add.triangle(0, 0, 0, 16, 8, 0, 16, 16, dark)
      .setStrokeStyle(2, outline), 8, -10).angle = 15;
    headAdd(scene.add.ellipse(0, 0, 10, 8, palette.body), 4, 6);
    addEyes(scene, headAdd, -1);
    headAdd(scene.add.circle(0, 0, 2, 0x333333), 9, 5);
  }

  if (palette.animal === "cat") {
    headAdd(scene.add.triangle(0, 0, 0, 14, 7, 0, 14, 14, dark)
      .setStrokeStyle(2, outline), -7, -11).angle = -10;
    headAdd(scene.add.triangle(0, 0, 0, 14, 7, 0, 14, 14, dark)
      .setStrokeStyle(2, outline), 7, -11).angle = 10;
    addEyes(scene, headAdd, 0);
    headAdd(scene.add.triangle(0, 0, 0, 6, 3, 0, 6, 6, shadeColor(palette.body, -10)), 8, 2);
    headAdd(scene.add.ellipse(0, 0, 1.5, 4, 0x333333), 3, 8);
    headAdd(scene.add.ellipse(0, 0, 1.5, 4, 0x333333), 6, 8);
  }

  if (palette.animal === "monkey") {
    headAdd(scene.add.circle(0, 0, 6, dark), -12, 0);
    headAdd(scene.add.circle(0, 0, 6, dark), 12, 0);
    headAdd(scene.add.ellipse(0, 0, 11, 9, palette.body), 2, 5);
    addEyes(scene, headAdd, -1);
    headAdd(scene.add.ellipse(0, 0, 1.5, 2.5, 0x333333), 0, 6);
    headAdd(scene.add.ellipse(0, 0, 1.5, 2.5, 0x333333), 4, 6);
  }

  if (palette.animal === "frog") {
    headAdd(scene.add.circle(0, 0, 5.5, 0xffffff)
      .setStrokeStyle(2, outline), -5, -11);
    headAdd(scene.add.circle(0, 0, 5.5, 0xffffff)
      .setStrokeStyle(2, outline), 5, -11);
    headAdd(scene.add.circle(0, 0, 2.5, 0x333333), -5, -11);
    headAdd(scene.add.circle(0, 0, 2.5, 0x333333), 5, -11);
    headAdd(scene.add.ellipse(0, 0, 12, 3, shadeColor(palette.body, -10)), 0, 6);
  }
}

function addEyes(scene, headAdd, xShift) {
  headAdd(scene.add.ellipse(0, 0, 5, 6, 0xffffff)
    .setStrokeStyle(1.5, 0x333333), -4 + xShift, -2);
  headAdd(scene.add.ellipse(0, 0, 5, 6, 0xffffff)
    .setStrokeStyle(1.5, 0x333333), 5 + xShift, -2);
  headAdd(scene.add.circle(0, 0, 2, 0x333333), -3 + xShift, -2);
  headAdd(scene.add.circle(0, 0, 2, 0x333333), 6 + xShift, -2);
}
