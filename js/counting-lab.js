// CountingLab — free-play counting. Objects sit scattered; each tap makes
// one hop into the parade line while the count is shown as numeral + word
// and spoken aloud. Abstract numbers become a concrete, visible model.

class CountingLab extends Phaser.Scene {
  constructor() {
    super("CountingLab");
  }

  create() {
    const w = this.scale.width;
    const lang = sceneLang(this);
    this.counted = 0;

    const item = Phaser.Utils.Array.GetRandom(COUNT_ITEMS);
    const total = Phaser.Math.Between(4, 9);
    this.total = total;

    this.add.rectangle(w / 2, 300, w, 600, 0xfdf3e0);
    this.add
      .text(w / 2, 62, fillTpl(COUNTING.tapPrompt[lang], { item: item.names[lang] }), {
        fontFamily: "Arial",
        fontSize: "26px",
        color: "#333",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    this.countLabel = this.add
      .text(w / 2, 130, "", {
        fontFamily: "Arial",
        fontSize: "40px",
        color: "#2a6f97",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    const cells = [];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        cells.push({ x: 170 + col * 230, y: 210 + row * 95 });
      }
    }
    Phaser.Utils.Array.Shuffle(cells);

    for (let i = 0; i < total; i++) {
      const spot = cells[i];
      const glyph = this.add
        .text(spot.x + Phaser.Math.Between(-14, 14), spot.y + Phaser.Math.Between(-8, 8), item.glyph, { fontSize: "50px" })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });

      glyph.on("pointerup", () => this.tapObject(glyph));
    }

    this.lineY = 510;
    addChrome(this);
  }

  tapObject(glyph) {
    if (glyph.getData("counted") || this.counted >= this.total) return;
    glyph.setData("counted", true);
    glyph.disableInteractive();

    const index = this.counted;
    this.counted += 1;
    const lang = sceneLang(this);

    this.tweens.add({
      targets: glyph,
      x: 135 + index * 75,
      y: this.lineY,
      angle: 360,
      scale: { from: 1.25, to: 1 },
      duration: 420,
      ease: "Back.easeOut",
    });

    this.countLabel.setText(
      fillTpl(COUNTING.countLine[lang], {
        n: this.counted,
        word: NUM_WORDS[this.counted][lang],
      })
    );
    speakText(this, NUM_WORDS[this.counted][lang]);

    if (this.counted === this.total) {
      this.time.delayedCall(500, () => this.finish());
    }
  }

  finish() {
    const lang = sceneLang(this);
    const text = fillTpl(COUNTING.wellDone[lang], { n: this.total });
    speakText(this, text);
    this.add
      .text(400, 395, text, {
        fontFamily: "Arial",
        fontSize: "28px",
        color: "#2a9d8f",
        fontStyle: "bold",
        backgroundColor: "#fdf3e0",
        padding: { x: 12, y: 6 },
      })
      .setOrigin(0.5);

    addPillButton(this, 400, 455, 170, 56, UI.again[lang], {
      fill: 0x2a9d8f,
      stroke: 0x1f7a6f,
      color: "#ffffff",
      fontSize: "24px",
    }, () => this.scene.restart());
  }
}
