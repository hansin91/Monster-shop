// Language picker — the first scene. Stores the choice in the registry so
// ShopScene localizes orders, shelf labels, and speech.

class LanguageScene extends Phaser.Scene {
  constructor() {
    super("LanguageScene");
  }

  create() {
    const w = this.scale.width;
    this.add.rectangle(w / 2, 300, w, 600, 0xfdf3e0);

    this.add
      .text(w / 2, 110, "Choose your language", {
        fontFamily: "Arial",
        fontSize: "26px",
        color: "#333",
        fontStyle: "bold",
      })
      .setOrigin(0.5);
    this.add
      .text(w / 2, 150, "Choisis ta langue — Wähle deine Sprache", {
        fontFamily: "Arial",
        fontSize: "20px",
        color: "#777",
      })
      .setOrigin(0.5);

    const names = { en: "English", fr: "Français", de: "Deutsch" };
    [
      { code: "en", flag: "🇬🇧", y: 250 },
      { code: "fr", flag: "🇫🇷", y: 360 },
      { code: "de", flag: "🇩🇪", y: 470 },
    ].forEach((option) => {
      const button = this.add
        .text(w / 2 - 60, option.y, option.flag, { fontSize: "60px" })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });
      button.on("pointerover", () => button.setScale(1.15));
      button.on("pointerout", () => button.setScale(1));
      button.on("pointerup", () => {
        this.registry.set("lang", option.code);
        this.scene.start("CharacterScene");
      });
      this.add
        .text(w / 2 + 50, option.y, names[option.code], {
          fontFamily: "Arial",
          fontSize: "28px",
          color: "#333",
        })
        .setOrigin(0.5);
    });
  }
}
