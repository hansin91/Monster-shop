// HubScene — the lab picker. Four PhET-inspired free-play labs as big,
// friendly cards. The globe in the chrome switches language instantly.

class HubScene extends Phaser.Scene {
  constructor() {
    super("HubScene");
  }

  create() {
    const w = this.scale.width;
    const lang = sceneLang(this);
    this.add.rectangle(w / 2, 300, w, 600, 0xfdf3e0);

    this.add
      .text(w / 2, 90, LAB.pickLab[lang], {
        fontFamily: "Arial",
        fontSize: "30px",
        color: "#333",
        fontStyle: "bold",
      })
      .setOrigin(0.5);
    this.speak(LAB.pickLab[lang]);

    LAB_LIST.forEach((lab, i) => {
      const x = 230 + (i % 2) * 340;
      const y = 230 + Math.floor(i / 2) * 210;

      const card = this.add
        .rectangle(x, y, 260, 160, 0xffffff)
        .setStrokeStyle(4, 0xffd166);
      this.add
        .text(x, y - 30, lab.glyph, { fontSize: "56px" })
        .setOrigin(0.5);
      this.add
        .text(x, y + 45, lab.names[lang], {
          fontFamily: "Arial",
          fontSize: "24px",
          color: "#444",
          fontStyle: "bold",
        })
        .setOrigin(0.5);

      const zone = this.add
        .rectangle(x, y, 260, 160, 0xffffff, 0.001)
        .setInteractive({ useHandCursor: true });
      zone.on("pointerover", () => card.setFillStyle(shadeColor(0xffffff, -6)));
      zone.on("pointerout", () => card.setFillStyle(0xffffff));
      zone.on("pointerup", () => {
        this.speak(lab.names[lang]);
        this.time.delayedCall(350, () => this.scene.start(lab.scene));
      });
    });

    addChrome(this, { home: false });
  }

  speak(text) {
    speakText(this, text);
  }
}
