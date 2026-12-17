// Character select — animated buddy previews. Each buddy is a small
// full-body emoji figure; its name is spoken in the chosen language
// before the labs begin.

class CharacterScene extends Phaser.Scene {
  constructor() {
    super("CharacterScene");
  }

  create() {
    const w = this.scale.width;
    const lang = sceneLang(this);
    this.add.rectangle(w / 2, 300, w, 600, 0xfdf3e0);

    this.add
      .text(w / 2, 100, LAB.pickBuddy[lang], {
        fontFamily: "Arial",
        fontSize: "28px",
        color: "#333",
        fontStyle: "bold",
      })
      .setOrigin(0.5);
    speakText(this, LAB.pickBuddy[lang]);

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
        speakText(this, character.names[lang]);
        this.time.delayedCall(400, () => this.scene.start("HubScene"));
      });

      this.add
        .text(x, y + 100, character.names[lang], {
          fontFamily: "Arial",
          fontSize: "22px",
          color: "#555",
        })
        .setOrigin(0.5);
    });
  }
}
