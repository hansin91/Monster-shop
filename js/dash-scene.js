// Monster Dash — Pepsiman-style auto-runner.
// The chosen character runs forward automatically on a 3-lane road. The
// player switches lanes or jumps: crates must be dodged, and each question
// gate has the correct answer in one of the three lanes. Right answers speed
// the run up, wrong answers and crashes let the monster pull ahead.

class DashScene extends Phaser.Scene {
  constructor() {
    super("DashScene");
  }

  init() {
    this.lang = this.registry.get("lang") || "en";
    this.character = this.registry.get("character") || CHARACTERS[0];
    this.target = 10;
    this.playerProgress = 0;
    this.monsterProgress = 0;
    this.speed = 220; // road scroll, px per second
    this.questionIndex = 0;
    this.lane = 1;
    this.jumpTime = null; // ms elapsed since jump start, null = grounded
    this.over = false;
    this.activeGate = null;
    this.obstacles = [];
  }

  create() {
    const w = this.scale.width;
    const h = this.scale.height;

    this.roadLeft = 250;
    this.roadRight = 650;
    this.roadCenter = 450;
    this.laneX = [330, 450, 570];
    this.carY = 520;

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
    this.playerHud = this.add
      .text(20, 14, `${this.character.names[this.lang]} — You`, {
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

    // Runner (full-body emoji, feet on the ground line) + shadow
    this.shadow = this.add
      .ellipse(this.laneX[this.lane], this.carY + 34, 60, 16, 0x000000, 0.3);
    this.runnerY = this.carY + 34;
    const runner = buildRunner(this, this.character, 1);
    runner.container.setPosition(this.laneX[this.lane], this.runnerY);
    this.runner = runner.container;
    this.runnerAnim = runner;

    // Touch zones: left third = lane left, right third = lane right, middle = jump
    this.touchHint = this.add
      .text(this.roadCenter, h - 20, "◀        ▲        ▶", {
        fontSize: "20px", color: "#ffffff", fontStyle: "bold",
      })
      .setOrigin(0.5)
      .setAlpha(0.6);
    this.input.on("pointerdown", (pointer) => {
      if (this.over) {
        this.scene.restart();
        return;
      }
      if (pointer.x < w / 3) {
        this.moveLane(-1);
      } else if (pointer.x > (2 * w) / 3) {
        this.moveLane(1);
      } else {
        this.startJump();
      }
    });

    // Keyboard: ←/→ lanes, ↑/Space jump
    this.cursors = this.input.keyboard.createCursorKeys();
    this.input.keyboard.on("keydown-SPACE", () => this.startJump());
    this.input.keyboard.on("keydown-UP", () => this.startJump());

    this.spawnGate();
  }

  update(time, delta) {
    if (this.over) return;
    const dt = delta / 1000;

    this.dashes.forEach((d) => {
      d.y += this.speed * dt;
      if (d.y > this.scale.height + 40) d.y -= this.dashWrap;
    });

    if (Phaser.Input.Keyboard.JustDown(this.cursors.left)) this.moveLane(-1);
    if (Phaser.Input.Keyboard.JustDown(this.cursors.right)) this.moveLane(1);

    this.updateJump(delta);
    this.updateObstacles(dt);
    this.checkCrashes();

    if (this.activeGate) {
      this.activeGate.container.y += this.speed * dt;
      if (this.activeGate.container.y >= this.carY) {
        this.resolveGate();
      }
    }
  }

  // ---- Movement ----------------------------------------------------------

  moveLane(dir) {
    const next = Phaser.Math.Clamp(this.lane + dir, 0, 2);
    if (next === this.lane) return;
    this.lane = next;
    this.tweens.add({
      targets: [this.runner, this.shadow],
      x: this.laneX[this.lane],
      duration: 120,
    });
  }

  startJump() {
    if (this.jumpTime !== null || this.over) return;
    this.jumpTime = 0;
    this.runnerAnim.setRunning(false);
  }

  jumpOffset() {
    if (this.jumpTime === null) return 0;
    return -70 * Math.sin(Math.PI * (this.jumpTime / 500));
  }

  updateJump(delta) {
    if (this.jumpTime === null) return;
    this.jumpTime += delta;
    if (this.jumpTime >= 500) {
      this.jumpTime = null;
      this.runnerAnim.setRunning(true);
      this.spawnDust();
    }
    const offset = this.jumpOffset();
    this.runner.y = this.runnerY + offset;
    const air = this.jumpTime === null ? 0 : Math.sin(Math.PI * (this.jumpTime / 500));
    this.shadow.setScale(1 - 0.4 * air).setAlpha(0.3 - 0.15 * air);
  }

  spawnDust() {
    if (this.over) return;
    const groundY = this.carY + 34;
    for (let i = 0; i < 6; i++) {
      const puff = this.add.ellipse(
        this.runner.x + Phaser.Math.Between(-18, 18),
        groundY + Phaser.Math.Between(-4, 2),
        Phaser.Math.Between(10, 18),
        Phaser.Math.Between(6, 10),
        0xf4f4f4,
        0.7
      );
      this.tweens.add({
        targets: puff,
        x: puff.x + Phaser.Math.Between(-30, 30),
        y: puff.y + Phaser.Math.Between(-12, -2),
        scale: { from: 0.4, to: 1.3 },
        alpha: { from: 0.7, to: 0 },
        duration: Phaser.Math.Between(280, 420),
        onComplete: () => puff.destroy(),
      });
    }
  }

  // ---- Obstacles ---------------------------------------------------------

  spawnObstacle(lane) {
    if (this.over) return;
    const crate = this.add
      .text(this.laneX[lane], -30, "🧱", { fontSize: "44px" })
      .setOrigin(0.5);
    crate.setData("lane", lane);
    crate.setData("hit", false);
    this.obstacles.push(crate);
  }

  updateObstacles(dt) {
    this.obstacles.forEach((crate) => {
      crate.y += this.speed * dt;
    });
    this.obstacles = this.obstacles.filter((crate) => {
      if (crate.y > this.scale.height + 40) {
        crate.destroy();
        return false;
      }
      return true;
    });
  }

  checkCrashes() {
    const air = this.jumpTime === null ? 0 : Math.sin(Math.PI * (this.jumpTime / 500));
    this.obstacles.forEach((crate) => {
      if (
        !crate.getData("hit") &&
        crate.getData("lane") === this.lane &&
        Math.abs(crate.y - this.carY) < 45 &&
        air < 0.45
      ) {
        crate.setData("hit", true);
        this.crash();
      }
    });
  }

  crash() {
    this.monsterProgress += 1;
    this.monsterBar.width = (this.monsterProgress / this.target) * 300;
    this.speed = Math.max(160, this.speed - 40);
    this.tweens.add({
      targets: this.runner,
      angle: { from: -25, to: 25 },
      duration: 80,
      yoyo: true,
      repeat: 3,
    });
    this.speak(RACE.ouch[this.lang]);
    if (this.monsterProgress >= this.target) this.finish(false);
  }

  // ---- Question gates ----------------------------------------------------

  spawnGate() {
    const builders = [
      () => this.vocabQuestion(),
      () => this.countQuestion(),
      () => this.addQuestion(),
    ];
    const gate = builders[this.questionIndex % builders.length]();
    this.questionIndex += 1;

    const container = this.add.container(this.roadCenter, -40);
    const signs = gate.texts.map((text, lane) =>
      this.add
        .text(this.laneX[lane] - this.roadCenter, 0, text, {
          fontFamily: "Arial",
          fontSize: "36px",
          color: "#333333",
          fontStyle: "bold",
        })
        .setOrigin(0.5)
    );
    container.add([
      this.add
        .rectangle(0, 0, this.roadRight - this.roadLeft, 70, 0xfff8e7, 0.95)
        .setStrokeStyle(3, 0xd9a066),
      ...signs,
    ]);
    gate.container = container;
    this.activeGate = gate;

    this.questionText.setText(gate.question);
    this.speak(gate.question);
  }

  resolveGate() {
    const gate = this.activeGate;
    const correct = this.lane === gate.correctLane;
    this.activeGate = null;
    gate.container.destroy();

    if (correct) {
      this.playerProgress += 1;
      this.speed = Math.min(520, this.speed + 25);
      this.speak(RACE.yes[this.lang]);
    } else {
      this.monsterProgress += 1;
      this.monsterBar.width = (this.monsterProgress / this.target) * 300;
      this.speak(`${RACE.no[this.lang]} ${gate.spoken}`);
    }

    this.playerBar.width = (this.playerProgress / this.target) * 300;

    if (this.playerProgress >= this.target) {
      this.finish(true);
    } else if (this.monsterProgress >= this.target) {
      this.finish(false);
    } else {
      this.scheduleObstaclesThenGate();
    }
  }

  scheduleObstaclesThenGate() {
    const lanes = Phaser.Utils.Array.Shuffle([0, 1, 2]).slice(
      0,
      Phaser.Math.Between(1, 2)
    );
    lanes.forEach((lane, i) =>
      this.time.delayedCall(500 + i * 900, () => this.spawnObstacle(lane))
    );
    this.time.delayedCall(500 + lanes.length * 900 + 900, () => this.spawnGate());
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
    const others = Phaser.Utils.Array.Shuffle(
      RACE_WORDS.filter((word) => word.glyph !== target.glyph)
    ).slice(0, 2);
    return this.makeGate(
      `${RACE.vocab[this.lang]} ${target.labels[this.lang]}`,
      target.glyph,
      others.map((word) => word.glyph),
      target.labels[this.lang]
    );
  }

  countQuestion() {
    const word = Phaser.Utils.Array.GetRandom(RACE_WORDS);
    const n = Phaser.Math.Between(2, 5);
    const others = [n - 2, n - 1, n + 1, n + 2]
      .filter((v) => v >= 1 && v <= 6 && v !== n)
      .sort(() => Math.random() - 0.5)
      .slice(0, 2);
    return this.makeGate(
      `${RACE.count[this.lang]} ${word.glyph.repeat(n)}`,
      String(n),
      others.map(String),
      String(n)
    );
  }

  addQuestion() {
    const a = Phaser.Math.Between(2, 5);
    const b = Phaser.Math.Between(1, 4);
    const sum = a + b;
    const others = [sum - 2, sum - 1, sum + 1, sum + 2]
      .filter((v) => v >= 0 && v <= 9 && v !== sum)
      .sort(() => Math.random() - 0.5)
      .slice(0, 2);
    return this.makeGate(
      `${a} + ${b} = ?`,
      String(sum),
      others.map(String),
      String(sum)
    );
  }

  makeGate(question, correctValue, distractors, spoken) {
    const lanes = Phaser.Utils.Array.Shuffle([0, 1, 2]);
    const texts = [];
    texts[lanes[0]] = correctValue;
    texts[lanes[1]] = distractors[0];
    texts[lanes[2]] = distractors[1];
    return { question, texts, correctLane: lanes[0], spoken };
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
