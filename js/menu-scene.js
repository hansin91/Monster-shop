// Game select — choose between the runner and the lemonade stand.

class MenuScene extends Phaser.Scene {
  constructor() {
    super("MenuScene");
  }

  lang() {
    return this.registry.get("lang") || "en";
  }

  create() {
    const w = this.scale.width;
    this.add.rectangle(w / 2, 300, w, 600, 0xfdf3e0);

    this.add
      .text(w / 2, 120, MENU.pick[this.lang()], {
        fontFamily: "Arial",
        fontSize: "30px",
        color: "#333",
        fontStyle: "bold",
      })
      .setOrigin(0.5);
    this.speak(MENU.pick[this.lang()]);

    const options = [
      { glyph: "🏃", key: "dash", label: MENU.dash[this.lang()], y: 250 },
      { glyph: "🍋", key: "lemon", label: MENU.lemon[this.lang()], y: 420 },
    ];
    options.forEach((option) => {
      const button = this.add
        .text(w / 2 - 110, option.y, option.glyph, { fontSize: "64px" })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });
      button.on("pointerover", () => button.setScale(1.15));
      button.on("pointerout", () => button.setScale(1));
      button.on("pointerup", () => this.scene.start(
        option.key === "dash" ? "DashScene" : "LemonadeScene"
      ));
      this.add
        .text(w / 2 + 40, option.y, option.label, {
          fontFamily: "Arial",
          fontSize: "28px",
          color: "#333",
        })
        .setOrigin(0.5);
    });
  }

  speak(text) {
    if (!window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = SPEECH_LANGS[this.lang()] || "en-US";
    utterance.rate = 0.95;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }
}
