// Monster Rally — the racer scene.
// The player's car races the monster. Questions alternate vocabulary,
// counting, and addition; each comes down the road as a gate with two answer
// signs. Steer through the correct gate: right answers speed you up, wrong
// ones let the monster pull ahead. First to the finish wins.

class RaceScene extends Phaser.Scene {
  constructor() {
    super("RaceScene");
  }

  init() {
    this.lang = this.registry.get("lang") || "en";
    this.target = 10;
    this.playerProgress = 0;
    this.monsterProgress = 0;
    this.speed = 220; // road scroll, px per second
    this.questionIndex = 0;
    this.over = false;
    this.activeGate = null;
  }

  create() {
    const w = this.scale.width;
    const h = this.scale.height;

    this.roadLeft = 250;
    this.roadRight = 650;
    this.roadCenter = 450;
    this.carY = h - 90;

    this.add.rectangle(w / 2, h / 2, w, h, 0x9ecf6b);
    this.add.rectangle(
      this.roadCenter, h / 2,
      this.roadRight - this.roadLeft, h, 0x56585c
    );

    this.dashes = [];
    for (let y = -40; y <= h + 40; y += 80) {
      this.dashes.push(
        this.add.rectangle(this.roadCenter, y, 8, 40, 0xf4f4f4)
      );
    }
    this.dashWrap = 720;

    // HUD: progress bars
    this.add.text(20, 14, "🏎️ You", {
      fontFamily: "Arial", fontSize: "18px", color: "#fff", fontStyle: "bold",
    });
    this.add.rectangle(20, 44, 304, 20, 0x000000, 0.35).setOrigin(0, 0.5);
    this.playerBar = this.add.rectangle(22, 44, 0, 16, 0x3498db)
      .setOrigin(0, 0.5);
    this.add.text(20, 60, "👾 Monster", {
      fontFamily: "Arial", fontSize: "18px", color: "#fff", fontStyle: "bold",
    });
    this.add.rectangle(20, 90, 304, 20, 0x000000, 0.35).setOrigin(0, 0.5);
    this.monsterBar = this.add.rectangle(22, 90, 0, 16, 0xe74c3c)
      .setOrigin(0, 0.5);

    // Question banner
    this.add
      .rectangle(this.roadCenter, 150, 380, 54, 0xfff8e7)
      .setStrokeStyle(3, 0xd9a066);
    this.questionText = this.add
      .text(this.roadCenter, 150, "", {
        fontFamily: "Arial", fontSize: "24px", color: "#333",
        align: "center", wordWrap: { width: 360 },
      })
      .setOrigin(0.5);

    // Language switcher
    const langButton = this.add
      .text(w - 30, 24, "🌐", { fontSize: "34px" })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    langButton.on("pointerup", () => this.scene.start("LanguageScene"));

    // Player car + boost flame
    this.flame = this.add
      .text(0, 0, "🔥", { fontSize: "32px" })
      .setOrigin(0.5)
      .setVisible(false);
    this.playerCar = this.add
      .text(this.roadCenter, this.carY, "🏎️", { fontSize: "60px" })
      .setOrigin(0.5);

    // Controls: arrow keys, or hold left/right half of the screen
    this.cursors = this.input.keyboard.createCursorKeys();
    this.steer = 0;
    this.input.on("pointerdown", (pointer) => {
      if (this.over) {
        this.scene.restart();
        return;
      }
      this.steer = pointer.x < this.roadCenter ? -1 : 1;
    });
    this.input.on("pointerup", () => {
      this.steer = 0;
    });

    this.spawnGate();
  }

  update(time, delta) {
    if (this.over) return;
    const dt = delta / 1000;

    this.dashes.forEach((d) => {
      d.y += this.speed * dt;
      if (d.y > this.scale.height + 40) d.y -= this.dashWrap;
    });

    const steer =
      (this.cursors.left.isDown ? -1 : 0) +
      (this.cursors.right.isDown ? 1 : 0) +
      this.steer;
    this.playerCar.x = Phaser.Math.Clamp(
      this.playerCar.x + steer * 420 * dt,
      this.roadLeft + 30,
      this.roadRight - 30
    );

    if (this.activeGate) {
      this.activeGate.container.y += this.speed * dt;
      if (this.activeGate.container.y >= this.carY) {
        this.resolveGate();
      }
    }
  }

  spawnGate() {
    const builders = [
      () => this.vocabQuestion(),
      () => this.countQuestion(),
      () => this.addQuestion(),
    ];
    const gate = builders[this.questionIndex % builders.length]();
    this.questionIndex += 1;

    const h = this.scale.height;
    const container = this.add.container(this.roadCenter, -40);
    container.add([
      this.add
        .rectangle(0, 0, this.roadRight - this.roadLeft, 70, 0xfff8e7, 0.95)
        .setStrokeStyle(3, 0xd9a066),
      this.add
        .text(-100, 0, gate.leftText, { fontSize: "34px" })
        .setOrigin(0.5),
      this.add
        .text(100, 0, gate.rightText, { fontSize: "34px" })
        .setOrigin(0.5),
    ]);
    gate.container = container;
    this.activeGate = gate;

    this.questionText.setText(gate.question);
    this.speak(gate.question);
  }

  resolveGate() {
    const gate = this.activeGate;
    const side = this.playerCar.x < this.roadCenter ? "left" : "right";
    const correct = side === gate.answer;
    this.activeGate = null;
    gate.container.destroy();

    if (correct) {
      this.playerProgress += 1;
      this.speed = Math.min(520, this.speed + 25);
      this.boost();
      this.speak(RACE.yes[this.lang]);
    } else {
      this.monsterProgress += 1;
      this.tweens.add({
        targets: this.playerCar,
        x: this.playerCar.x + 8,
        duration: 50,
        yoyo: true,
        repeat: 3,
      });
      this.speak(`${RACE.no[this.lang]} ${gate.spoken}`);
    }

    this.playerBar.width = (this.playerProgress / this.target) * 300;
    this.monsterBar.width = (this.monsterProgress / this.target) * 300;

    if (this.playerProgress >= this.target) {
      this.finish(true);
    } else if (this.monsterProgress >= this.target) {
      this.finish(false);
    } else {
      this.time.delayedCall(700, () => this.spawnGate());
    }
  }

  boost() {
    this.flame
      .setPosition(this.playerCar.x, this.playerCar.y + 40)
      .setVisible(true);
    this.time.delayedCall(450, () => this.flame.setVisible(false));
  }

  finish(won) {
    this.over = true;
    const text = won ? RACE.win[this.lang] : RACE.lose[this.lang];
    const banner = this.add
      .rectangle(this.roadCenter, 320, 480, 110, 0xfff8e7)
      .setStrokeStyle(4, won ? 0x2ecc71 : 0xe74c3c);
    const label = this.add
      .text(this.roadCenter, 320, text, {
        fontFamily: "Arial", fontSize: "26px", color: "#333",
        align: "center", wordWrap: { width: 440 },
      })
      .setOrigin(0.5);
    this.add.container(0, 0, [banner, label]).setDepth(10);
    this.speak(text);
  }

  // ---- Question builders -------------------------------------------------

  vocabQuestion() {
    const target = Phaser.Utils.Array.GetRandom(RACE_WORDS);
    const distractor = Phaser.Utils.Array.GetRandom(
      RACE_WORDS.filter((word) => word.glyph !== target.glyph)
    );
    return this.makeGate(
      `${RACE.vocab[this.lang]} ${target.labels[this.lang]}`,
      target.glyph,
      distractor.glyph,
      target.labels[this.lang]
    );
  }

  countQuestion() {
    const word = Phaser.Utils.Array.GetRandom(RACE_WORDS);
    const n = Phaser.Math.Between(2, 5);
    let other = n + (Math.random() < 0.5 ? -1 : 1);
    if (other < 1 || other > 6) other = n + (other < n ? 1 : -1);
    return this.makeGate(
      `${RACE.count[this.lang]} ${word.glyph.repeat(n)}`,
      String(n),
      String(other),
      String(n)
    );
  }

  addQuestion() {
    const a = Phaser.Math.Between(2, 5);
    const b = Phaser.Math.Between(1, 4);
    const sum = a + b;
    let other = sum + (Math.random() < 0.5 ? -1 : 1);
    if (other < 0) other = sum + 1;
    return this.makeGate(`${a} + ${b} = ?`, String(sum), String(other), String(sum));
  }

  makeGate(question, leftText, rightText, spoken) {
    const answerIsLeft = Math.random() < 0.5;
    return {
      question,
      leftText: answerIsLeft ? leftText : rightText,
      rightText: answerIsLeft ? rightText : leftText,
      answer: answerIsLeft ? "left" : "right",
      spoken,
    };
  }

  speak(text) {
    if (!window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = SPEECH_LANGS[this.lang] || "en-US";
    utterance.rate = 0.95;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }
}
