// Character select — animated runner previews (not emoji heads). Each
// character is a small walking figure in its own colors; its name is spoken
// in the chosen language before the run starts.

class CharacterScene extends Phaser.Scene {
  constructor() {
    super("CharacterScene");
  }

  create() {
    const w = this.scale.width;
    this.add.rectangle(w / 2, 300, w, 600, 0xfdf3e0);

    this.add
      .text(w / 2, 100, LEMON.shopkeeper[this.lang()], {
        fontFamily: "Arial",
        fontSize: "28px",
        color: "#333",
        fontStyle: "bold",
      })
      .setOrigin(0.5);
    this.speak(LEMON.shopkeeper[this.lang()]);

    CHARACTERS.forEach((character, i) => {
      const x = 160 + (i % 2) * 480;
      const y = 240 + Math.floor(i / 2) * 200;

      const runner = buildRunner(this, character, 1.2);
      runner.container.setPosition(x, y + 10);

      const zone = this.add
        .rectangle(x, y + 10, 170, 150, 0xffffff, 0.001)
        .setInteractive({ useHandCursor: true });
      zone.on("pointerover", () => runner.container.setScale(1.35));
      zone.on("pointerout", () => runner.container.setScale(1.2));
      zone.on("pointerup", () => {
        this.registry.set("character", character);
        this.speak(character.names[this.lang()]);
        this.time.delayedCall(400, () => this.scene.start("LemonadeScene"));
      });

      this.add
        .text(x, y + 100, character.names[this.lang()], {
          fontFamily: "Arial",
          fontSize: "22px",
          color: "#555",
        })
        .setOrigin(0.5);
    });
  }

  lang() {
    return this.registry.get("lang") || "en";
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
