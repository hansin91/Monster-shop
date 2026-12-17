// MoneyLab — free-play coin building. A target amount, three coin values;
// dropped coins pile visibly into the jar so the quantity stays concrete.
// Overshoot gently resets the pile — no punishment, just visible feedback.

class MoneyLab extends Phaser.Scene {
  constructor() {
    super("MoneyLab");
  }

  create() {
    const w = this.scale.width;
    const lang = sceneLang(this);
    this.target = Phaser.Math.Between(3, 9);
    this.total = 0;
    this.coins = [];
    this.done = false;
    this.resetting = false;

    this.add.rectangle(w / 2, 300, w, 600, 0xfdf3e0);
    this.add
      .text(w / 2, 62, fillTpl(MONEY.makeTarget[lang], { n: this.target }), {
        fontFamily: "Arial",
        fontSize: "28px",
        color: "#333",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    this.jar = this.add
      .rectangle(400, 290, 250, 240, 0xe8f4fd)
      .setStrokeStyle(5, 0x88b8d8);

    this.totalLabel = this.add
      .text(w / 2, 138, "0", {
        fontFamily: "Arial",
        fontSize: "46px",
        color: "#b07d2b",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    MONEY_COINS.forEach((value, i) => {
      addPillButton(this, 250 + i * 150, 545, 84, 84, String(value), {
        fill: 0xffd166,
        stroke: 0xb07d2b,
        color: "#7a5200",
        fontSize: "34px",
      }, () => this.dropCoin(value));
    });

    addPillButton(this, 105, 545, 120, 56, MONEY.undo[lang], {
      fill: 0xe9ecef,
      stroke: 0xadb5bd,
      color: "#495057",
      fontSize: "18px",
    }, () => this.undo());

    addChrome(this);
  }

  dropCoin(value) {
    if (this.done || this.resetting) return;
    const lang = sceneLang(this);
    this.total += value;
    const coin = this.add
      .text(
        400 + Phaser.Math.Between(-85, 85),
        290 + Phaser.Math.Between(-70, 70),
        "🪙", { fontSize: "38px" }
      )
      .setOrigin(0.5);
    this.tweens.add({
      targets: coin,
      scale: { from: 1.6, to: 1 },
      y: coin.y,
      duration: 200,
      ease: "Bounce.easeOut",
    });
    this.coins.push({ value, sprite: coin });

    this.totalLabel.setText(String(this.total));

    if (this.total === this.target) {
      this.done = true;
      this.celebrate();
    } else if (this.total > this.target) {
      const text = fillTpl(MONEY.oops[lang], { n: this.total });
      this.totalLabel.setText(text).setFontSize("24px");
      speakText(this, text);
      this.resetting = true;
      this.tweens.add({
        targets: this.jar,
        x: { from: 408, to: 392 },
        duration: 60,
        yoyo: true,
        repeat: 3,
        onComplete: () => {
          this.jar.x = 400;
          this.coins.forEach((coin) => coin.sprite.destroy());
          this.coins = [];
          this.total = 0;
          this.resetting = false;
          this.totalLabel.setText("0").setFontSize("46px");
        },
      });
    }
  }

  undo() {
    if (this.done || this.resetting || this.coins.length === 0) return;
    const coin = this.coins.pop();
    this.total -= coin.value;
    coin.sprite.destroy();
    this.totalLabel.setText(String(this.total));
  }

  celebrate() {
    const lang = sceneLang(this);
    const text = fillTpl(MONEY.perfect[lang], { n: this.target });
    speakText(this, text);
    this.add
      .text(400, 445, text, {
        fontFamily: "Arial",
        fontSize: "26px",
        color: "#2a9d8f",
        fontStyle: "bold",
        backgroundColor: "#fdf3e0",
        padding: { x: 12, y: 6 },
      })
      .setOrigin(0.5);

    addPillButton(this, 655, 138, 170, 56, UI.again[lang], {
      fill: 0x2a9d8f,
      stroke: 0x1f7a6f,
      color: "#ffffff",
      fontSize: "24px",
    }, () => this.scene.restart());
  }
}
