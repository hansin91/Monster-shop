// AddingLab — free-play visual addition. Two emoji groups stand apart;
// picking the right sum makes them slide together and count themselves,
// so "3 + 2" becomes one visible pile of 5.

class AddingLab extends Phaser.Scene {
  constructor() {
    super("AddingLab");
  }

  create() {
    const w = this.scale.width;
    this.roundIndex = 0;
    this.roundsTotal = 5;

    this.add.rectangle(w / 2, 300, w, 600, 0xfdf3e0);

    this.prompt = this.add
      .text(w / 2, 62, "", {
        fontFamily: "Arial",
        fontSize: "38px",
        color: "#333",
        fontStyle: "bold",
      })
      .setOrigin(0.5);
    this.add
      .text(400, 225, "+", { fontFamily: "Arial", fontSize: "52px", color: "#555" })
      .setOrigin(0.5);

    this.feedback = this.add
      .text(w / 2, 330, "", {
        fontFamily: "Arial",
        fontSize: "24px",
        color: "#2a9d8f",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    this.groupA = this.add.container(230, 225);
    this.groupB = this.add.container(570, 225);

    this.progress = this.add
      .text(w - 38, 78, "", {
        fontFamily: "Arial",
        fontSize: "20px",
        color: "#777",
      })
      .setOrigin(0.5);

    this.buttonXs = [250, 400, 550];
    this.buttons = [];

    addChrome(this);
    this.nextRound();
  }

  placeGroup(container, count) {
    const cols = Math.min(count, 3);
    const rows = Math.ceil(count / 3);
    const placed = [];
    for (let i = 0; i < count; i++) {
      const col = i % 3;
      const row = Math.floor(i / 3);
      placed.push({
        x: (col - (cols - 1) / 2) * 62,
        y: (row - (rows - 1) / 2) * 62,
      });
    }
    placed.forEach((spot, i) => {
      const glyph = this.add
        .text(spot.x, spot.y, "🍎", { fontSize: "44px" })
        .setOrigin(0.5);
      container.add(glyph);
      glyph.setData("home", { x: spot.x, y: spot.y });
      if (i === count - 1) glyph.name = "last";
    });
  }

  clearGroup(container) {
    container.removeAll(true);
  }

  nextRound() {
    const lang = sceneLang(this);
    this.roundIndex += 1;
    this.progress.setText(`${this.roundIndex}/${this.roundsTotal}`);
    this.answered = false;

    this.clearGroup(this.groupA);
    this.clearGroup(this.groupB);
    this.groupA.setPosition(230, 225);
    this.groupB.setPosition(570, 225);

    this.a = Phaser.Math.Between(1, 5);
    this.b = Phaser.Math.Between(1, 5);
    this.sum = this.a + this.b;
    this.placeGroup(this.groupA, this.a);
    this.placeGroup(this.groupB, this.b);

    this.prompt.setText(fillTpl(ADDING.prompt, { a: this.a, b: this.b }));
    this.feedback.setText("");

    const wrongs = Phaser.Utils.Array.Shuffle([1, -1, 2, -2])
      .map((d) => this.sum + d)
      .filter((v) => v >= 0 && v <= 10 && v !== this.sum)
      .filter((v, i, arr) => arr.indexOf(v) === i)
      .slice(0, 2);
    const options = Phaser.Utils.Array.Shuffle([this.sum, ...wrongs]);

    options.forEach((value, i) => {
      const style = {
        fill: 0xffffff, stroke: 0xffd166, color: "#444", fontSize: "30px",
      };
      if (this.buttons[i]) {
        this.buttons[i].text.setText(String(value));
        this.buttons[i].zone.off("pointerup");
      } else {
        this.buttons[i] = addPillButton(
          this, this.buttonXs[i], 470, 84, 84, String(value), style, () => {}
        );
      }
      this.buttons[i].zone.on("pointerup", () =>
        this.pick(this.buttons[i], value)
      );
    });
  }

  pick(button, value) {
    if (this.answered) return;
    const lang = sceneLang(this);

    if (value === this.sum) {
      this.answered = true;
      this.feedback
        .setText(
          fillTpl(ADDING.yes[lang], {
            a: this.a, b: this.b, c: this.sum,
          })
        )
        .setColor("#2a9d8f");
      speakText(this, fillTpl(ADDING.yes[lang], {
        a: this.a, b: this.b, c: this.sum,
      }));

      this.tweens.add({
        targets: this.groupA,
        x: 355,
        duration: 500,
        ease: "Sine.easeInOut",
      });
      this.tweens.add({
        targets: this.groupB,
        x: 445,
        duration: 500,
        ease: "Sine.easeInOut",
        onComplete: () => {
          this.feedback.setText(
            fillTpl(ADDING.merged[lang], { n: this.sum })
          );
        },
      });

      this.time.delayedCall(1400, () => {
        if (this.roundIndex >= this.roundsTotal) this.finish();
        else this.nextRound();
      });
    } else {
      this.feedback
        .setText(fillTpl(ADDING.no[lang], { n: value }))
        .setColor("#e76f51");
      this.tweens.add({
        targets: button.bg,
        x: { from: button.bg.x - 10, to: button.bg.x + 10 },
        duration: 60,
        yoyo: true,
        repeat: 3,
        onComplete: () => (button.bg.x = button.text.x),
      });
    }
  }

  finish() {
    const lang = sceneLang(this);
    speakText(this, UI.allDone[lang]);
    this.prompt.setText("🎉");
    this.feedback.setText(UI.allDone[lang]);
    this.buttons.forEach((button) => {
      button.bg.setVisible(false);
      button.text.setVisible(false);
      button.zone.disableInteractive();
    });

    addPillButton(this, 400, 560, 170, 56, UI.again[lang], {
      fill: 0x2a9d8f,
      stroke: 0x1f7a6f,
      color: "#ffffff",
      fontSize: "24px",
    }, () => this.scene.restart());
  }
}
