// Shared helpers for the Play Labs scenes.

// buildRunner — a full-body emoji buddy preview with a simple, readable
// idle animation: bobbing and tilting. Returns { container, setRunning }.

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

// shadeColor — lightens/darkens an integer color by a percentage.
function shadeColor(color, percent) {
  const c = Phaser.Display.Color.IntegerToColor(color);
  const channel = (v) =>
    Phaser.Math.Clamp(Math.round(v * (1 + percent / 100)), 0, 255);
  return Phaser.Display.Color.GetColor(
    channel(c.red), channel(c.green), channel(c.blue)
  );
}

// fillTpl — replaces {key} placeholders in a localized template string.
function fillTpl(str, map) {
  return str.replace(/\{(\w+)\}/g, (match, key) =>
    map && map[key] !== undefined ? String(map[key]) : match
  );
}

// sceneLang — the current language code from the registry.
function sceneLang(scene) {
  return scene.registry.get("lang") || "en";
}

// speakText — says a string aloud in the scene's language.
function speakText(scene, text) {
  if (!window.speechSynthesis) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = SPEECH_LANGS[sceneLang(scene)] || "en-US";
  utterance.rate = 0.95;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

// addPillButton — a rounded-feel button: soft fill, hover shade, tap action.
function addPillButton(scene, x, y, w, h, label, style, onTap) {
  const bg = scene.add
    .rectangle(x, y, w, h, style.fill, 1)
    .setStrokeStyle(3, style.stroke);
  const text = scene.add
    .text(x, y, label, {
      fontFamily: "Arial",
      fontSize: style.fontSize || "24px",
      color: style.color || "#333",
      fontStyle: "bold",
    })
    .setOrigin(0.5);
  const zone = scene.add
    .rectangle(x, y, w, h, 0xffffff, 0.001)
    .setInteractive({ useHandCursor: true });
  zone.on("pointerover", () => bg.setFillStyle(shadeColor(style.fill, 12)));
  zone.on("pointerout", () => bg.setFillStyle(style.fill));
  zone.on("pointerup", onTap);
  return { bg, text, zone };
}

// addChrome — the PhET-style chrome shared by every lab: a home button
// top-left and a globe top-right that switches language instantly and
// re-renders the whole scene. Pass { home: false } on the hub itself.
function addChrome(scene, opts) {
  const options = opts || {};
  const w = scene.scale.width;

  if (options.home !== false) {
    const home = scene.add
      .text(38, 34, "🏠", { fontSize: "34px" })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    home.on("pointerover", () => home.setScale(1.15));
    home.on("pointerout", () => home.setScale(1));
    home.on("pointerup", () => scene.scene.start("HubScene"));
  }

  const globe = scene.add
    .text(w - 38, 34, "🌐", { fontSize: "34px" })
    .setOrigin(0.5)
    .setInteractive({ useHandCursor: true });
  globe.on("pointerover", () => globe.setScale(1.15));
  globe.on("pointerout", () => globe.setScale(1));
  globe.on("pointerup", () => {
    const order = ["en", "fr", "de"];
    const next = order[(order.indexOf(sceneLang(scene)) + 1) % order.length];
    scene.registry.set("lang", next);
    scene.scene.restart();
  });
}
