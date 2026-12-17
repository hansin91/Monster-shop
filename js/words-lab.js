// WordsLab — free-play vocabulary. A big picture and three word buttons in
// the chosen language; the picture can always be tapped to hear its name
// again. Correct taps sparkle and advance, wrong taps just wobble.

class WordsLab extends Phaser.Scene {
  constructor() {
    super("WordsLab");
  }

  create() {
    const w = this.scale.width;
    const lang = sceneLang(this);
    this.roundIndex = 0;
    this.roundsTotal = 5;

    this.add.rectangle(w / 2, 300, w, 600, 0xfdf3e0);

    this.picture = this.add
      .text(w / 2, 165, "", { fontSize: "96px" })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    this.prompt = this.add
      .text(w / 2, 275, "", {
        fontFamily: "Arial",
        fontSize: "26px",
        color: "#333",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    this.feedback = this.add
      .text(w / 2, 325, "", {
        fontFamily: "Arial",
        fontSize: "22px",
        color: "#2a9d8f",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    this.buttonSlots = [380, 452, 524].map((y) => ({ x: 400, y }));
    this.progress = this.add
      .text(w - 38, 78, "", {
        fontFamily: "Arial",
        fontSize: "20px",
        color: "#777",
      })
      .setOrigin(0.5);

    addChrome(this);
    this.nextRound();
  }

  nextRound() {
    const lang = sceneLang(this);
    this.roundIndex += 1;
    this.progress.setText(`${this.roundIndex}/${this.roundsTotal}`);

    const correct = Phaser.Utils.Array.GetRandom(WORDS);
    const others = Phaser.Utils.Array.Shuffle(
      WORDS.filter((entry) => entry !== correct)
    ).slice(0, 2);
    this.choices = Phaser.Utils.Array.Shuffle([correct, ...others]);
    this.answered = false;

    this.picture.setText(correct.glyph).off("pointerup");
    this.picture.on("pointerup", () => speakText(this, correct.names[lang]));
    this.prompt.setText(fillTpl(WORDS_UI.find[lang], { glyph: correct.glyph }));
    this.feedback.setText("");

    this.buttonSlots.forEach((slot, i) => {
      const name = this.choices[i].names[lang];
      if (this.buttons && this.buttons[i]) {
        this.buttons[i].text.setText(name);
        this.buttons[i].zone.off("pointerup");
      } else {
        this.buttons = this.buttons || [];
        this.buttons[i] = addPillButton(
          this, slot.x, slot.y, 380, 56, name,
          { fill: 0xffffff, stroke: 0xffd166, color: "#444", fontSize: "24px" },
          () => {}
        );
      }
      this.buttons[i].zone.on("pointerup", () =>
        this.pick(this.buttons[i], this.choices[i], correct)
      );
    });
  }

  pick(button, choice, correct) {
    if (this.answered) return;
    const lang = sceneLang(this);

    if (choice === correct) {
      this.answered = true;
      this.feedback
        .setText(fillTpl(WORDS_UI.yes[lang], { word: correct.names[lang] }))
        .setColor("#2a9d8f");
      speakText(this, correct.names[lang]);
      this.tweens.add({
        targets: this.picture,
        scale: { from: 1, to: 1.25 },
        duration: 180, yoyo: true,
      });
      this.time.delayedCall(1000, () => {
        if (this.roundIndex >= this.roundsTotal) this.finish();
        else this.nextRound();
      });
    } else {
      this.feedback.setText(WORDS_UI.no[lang]).setColor("#e76f51");
      this.tweens.add({
        targets: button.text,
        x: { from: button.text.x - 10, to: button.text.x + 10 },
        duration: 60,
        yoyo: true,
        repeat: 3,
        onComplete: () => (button.text.x = 400),
      });
    }
  }

  finish() {
    const lang = sceneLang(this);
    speakText(this, UI.allDone[lang]);
    this.picture.setText("🎉");
    this.prompt.setText(UI.allDone[lang]);
    this.feedback.setText("");
    this.buttons.forEach((button) => {
      button.bg.setVisible(false);
      button.text.setVisible(false);
      button.zone.disableInteractive();
    });

    addPillButton(this, 400, 430, 170, 56, UI.again[lang], {
      fill: 0x2a9d8f,
      stroke: 0x1f7a6f,
      color: "#ffffff",
      fontSize: "24px",
    }, () => this.scene.restart());
  }
}
