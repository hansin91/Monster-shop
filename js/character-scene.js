// Character select — Pepsiman-style runner picker. Speaks the character's
// name in the chosen language, then starts the run.

class CharacterScene extends Phaser.Scene {
  constructor() {
    super("CharacterScene");
  }

  create() {
    const w = this.scale.width;
    this.add.rectangle(w / 2, 300, w, 600, 0xfdf3e0);

    this.add
      .text(w / 2, 120, RACE.pick[this.lang()], {
        fontFamily: "Arial",
        fontSize: "28px",
        color: "#333",
        fontStyle: "bold",
      })
      .setOrigin(0.5);
    this.speak(RACE.pick[this.lang()]);

    CHARACTERS.forEach((character, i) => {
      const x = 160 + (i % 2) * 480;
      const y = 250 + Math.floor(i / 2) * 200;
      const button = this.add
        .text(x, y, character.glyph, { fontSize: "72px" })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });
      button.on("pointerover", () => button.setScale(1.15));
      button.on("pointerout", () => button.setScale(1));
      button.on("pointerup", () => {
        this.registry.set("character", character.glyph);
        this.speak(character.names[this.lang()]);
        this.time.delayedCall(400, () => this.scene.start("DashScene"));
      });
      this.add
        .text(x, y + 62, character.names[this.lang()], {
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
