// Lemonade Tycoon — a kid-sized business simulation, localized in EN/FR/DE
// and turned into language + math practice:
// buy supplies to a spoken shopping list (counting), set a price against the
// day's weather, serve customers who order in the chosen language
// (listening), answer "N x price = ?" at the till (multiplication), upgrade
// the stand, and progress from the suburbs to the stadium in 5 days.

class LemonadeScene extends Phaser.Scene {
  constructor() {
    super("LemonadeScene");
  }

  init() {
    this.lang = this.registry.get("lang") || "en";
    this.character = this.registry.get("character") || CHARACTERS[0];
    this.day = 1;
    this.coins = 20;
    this.earnedToday = 0;
    this.upgrades = 0;
    this.over = false;
    this.ui = [];
  }

  create() {
    const w = this.scale.width;

    this.add.rectangle(w / 2, 300, w, 600, 0xfdf3e0);
    this.add
      .text(60, 60, this.character.glyph, { fontSize: "52px" })
      .setOrigin(0.5);

    this.dayText = this.add
      .text(w / 2, 30, "", {
        fontFamily: "Arial", fontSize: "22px", color: "#555", fontStyle: "bold",
      })
      .setOrigin(0.5);
    this.coinText = this.add
      .text(w - 90, 30, "", {
        fontFamily: "Arial", fontSize: "22px", color: "#b8860b", fontStyle: "bold",
      })
      .setOrigin(0.5);

    const langButton = this.add
      .text(w - 30, 80, "🌐", { fontSize: "30px" })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    langButton.on("pointerup", () => this.scene.start("LanguageScene"));

    this.taskText = this.add
      .text(w / 2, 95, "", {
        fontFamily: "Arial", fontSize: "24px", color: "#333",
        align: "center", wordWrap: { width: 620 },
      })
      .setOrigin(0.5);
    this.hintText = this.add
      .text(w / 2, 150, "", {
        fontFamily: "Arial", fontSize: "20px", color: "#c0392b", fontStyle: "bold",
        align: "center", wordWrap: { width: 620 },
      })
      .setOrigin(0.5);

    this.input.on("pointerdown", () => {
      if (this.over) this.scene.restart();
    });

    this.startDay();
  }

  // ---- Shared helpers ----------------------------------------------------

  t(template, map) {
    return fillTpl(template[this.lang], map);
  }

  speak(text) {
    if (!window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = SPEECH_LANGS[this.lang] || "en-US";
    utterance.rate = 0.95;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  clearUI() {
    this.ui.forEach((obj) => obj.destroy());
    this.ui = [];
  }

  addUI(obj) {
    this.ui.push(obj);
    return obj;
  }

  button(x, y, label, size, color, onUp) {
    const rect = this.addUI(
      this.add.rectangle(x, y, size.width, size.height, color)
        .setStrokeStyle(3, shadeColor(color, -30))
        .setInteractive({ useHandCursor: true })
    );
    const text = this.addUI(
      this.add.text(x, y, label, {
        fontFamily: "Arial", fontSize: "26px", color: "#333", fontStyle: "bold",
      }).setOrigin(0.5)
    );
    rect.on("pointerup", onUp);
    return { rect, text };
  }

  updateHud() {
    const location = LOCATIONS.find((l) => this.day <= l.lastDay);
    this.dayText.setText(
      `☀️🌧 ${this.t(LEMON.day)} ${this.day} — ${location.names[this.lang]}`
    );
    this.coinText.setText(`🪙 ${this.coins}`);
  }

  // ---- Day flow ----------------------------------------------------------

  startDay() {
    this.earnedToday = 0;
    this.weather = this.pickWeather();
    this.location = LOCATIONS.find((l) => this.day <= l.lastDay);
    this.customersTotal = Math.max(
      2,
      3 + this.day + this.upgrades + this.weather.bonus + this.location.bonus
    );
    this.updateHud();
    this.startPrep();
  }

  pickWeather() {
    const roll = Math.random();
    let acc = 0;
    for (const weather of WEATHERS) {
      acc += weather.chance;
      if (roll <= acc) return weather;
    }
    return WEATHERS[0];
  }

  // ---- Phase: buy supplies ----------------------------------------------

  dayList() {
    return {
      lemon: 2 + this.day,
      sugar: 1 + this.day,
      cup: 3 + this.day,
    };
  }

  listString() {
    return Object.entries(this.list)
      .map(([id, n]) => {
        const item = LEMON_ITEMS.find((i) => i.id === id);
        return this.t(LEMON.buyItem, { n, item: item.names[this.lang] });
      })
      .join(", ");
  }

  startPrep() {
    this.phase = "prep";
    this.clearUI();
    this.cart = new Map();
    this.list = this.dayList();
    this.cartLabels = {};

    const order = this.listString();
    this.taskText.setText(`${this.t(LEMON.supplies)}\n${order}`);
    this.speak(`${this.t(LEMON.supplies)} ${order}`);
    this.hintText.setText("");

    LEMON_ITEMS.forEach((item, i) => {
      const x = 130 + i * 180;
      this.addUI(
        this.add.text(x, 280, item.glyph, { fontSize: "56px" })
          .setOrigin(0.5)
          .setInteractive({ useHandCursor: true })
          .on("pointerup", () => this.cartAdd(item.id))
      );
      this.addUI(
        this.add.text(x, 330, `${item.cost}🪙 — ${item.names[this.lang]}`, {
          fontFamily: "Arial", fontSize: "15px", color: "#555",
        }).setOrigin(0.5)
      );
      this.cartLabels[item.id] = this.addUI(
        this.add.text(x, 390, "x 0", {
          fontFamily: "Arial", fontSize: "24px", color: "#333", fontStyle: "bold",
        }).setOrigin(0.5)
      );
    });

    this.button(
      this.scale.width / 2, 500,
      this.t(LEMON.buyButton), { width: 220, height: 60 }, 0x2ecc71,
      () => this.buySupplies()
    );
  }

  cartAdd(id) {
    if (this.phase !== "prep") return;
    this.cart.set(id, (this.cart.get(id) || 0) + 1);
    this.cartLabels[id].setText(`x ${this.cart.get(id)}`);
  }

  buySupplies() {
    if (this.phase !== "prep") return;
    for (const [id, count] of Object.entries(this.list)) {
      if ((this.cart.get(id) || 0) !== count) return this.retryPrep();
    }
    for (const [id, count] of this.cart) {
      if (!this.list[id] && count > 0) return this.retryPrep();
    }

    const total = LEMON_ITEMS.reduce(
      (sum, item) => sum + item.cost * (this.cart.get(item.id) || 0),
      0
    );
    this.coins -= total;
    this.updateHud();
    this.speak(LEMON.ok[this.lang]);
    this.startPrice();
  }

  retryPrep() {
    const order = this.listString();
    this.hintText.setText(`${this.t(LEMON.retryList)} ${order}`);
    this.speak(`${this.t(LEMON.supplies)} ${order}`);
    this.cart = new Map();
    Object.values(this.cartLabels).forEach((label) => label.setText("x 0"));
  }

  // ---- Phase: set price --------------------------------------------------

  startPrice() {
    this.phase = "price";
    this.clearUI();
    this.price = 2;

    const weatherHint = this.t(LEMON[`priceHint${cap(this.weather.id)}`]);
    this.taskText.setText(`${this.weather.glyph} ${this.t(LEMON.priceTitle)}`);
    this.hintText.setText(this.weather.glyph + " " + weatherHint);
    this.speak(weatherHint);

    this.priceLabel = this.addUI(
      this.add.text(this.scale.width / 2, 320, "🪙 2", {
        fontFamily: "Arial", fontSize: "48px", color: "#b8860b", fontStyle: "bold",
      }).setOrigin(0.5)
    );
    this.button(
      this.scale.width / 2 - 160, 320,
      "−", { width: 70, height: 70 }, 0xe74c3c,
      () => this.setPrice(-1)
    );
    this.button(
      this.scale.width / 2 + 160, 320,
      "+", { width: 70, height: 70 }, 0x2ecc71,
      () => this.setPrice(1)
    );
    this.button(
      this.scale.width / 2, 480,
      this.t(LEMON.done), { width: 220, height: 60 }, 0x3498db,
      () => this.finishPrice()
    );
  }

  setPrice(delta) {
    if (this.phase !== "price") return;
    this.price = Phaser.Math.Clamp(this.price + delta, 1, 5);
    this.priceLabel.setText(`🪙 ${this.price}`);
  }

  finishPrice() {
    if (this.phase !== "price") return;
    this.startSell();
  }

  // ---- Phase: serve customers -------------------------------------------

  startSell() {
    this.phase = "sell";
    this.customerIndex = 0;
    this.nextCustomer();
  }

  nextCustomer() {
    if (this.phase === "dayEnd" || this.phase === "over") return;
    this.clearUI();
    this.phase = "sell";
    this.hintText.setText("");
    this.served = 0;
    this.orderCount = Phaser.Math.Between(1, 3);

    const customer = Phaser.Utils.Array.GetRandom(
      ["🧒", "👧", "🧑", "👵", "👴", "🐻"]
    );
    this.addUI(
      this.add.text(120, 300, customer, { fontSize: "64px" }).setOrigin(0.5)
    );

    this.orderText = this.t(LEMON.want, { n: this.orderCount });
    this.taskText.setText(this.orderText);
    this.speak(this.orderText);

    this.servedLabel = this.addUI(
      this.add.text(this.scale.width - 130, 300, "🥤 x 0", {
        fontFamily: "Arial", fontSize: "30px", color: "#333", fontStyle: "bold",
      }).setOrigin(0.5)
    );

    this.addUI(
      this.add.text(this.scale.width / 2 - 40, 330, "🥤", { fontSize: "72px" })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true })
        .on("pointerup", () => this.serveCup())
    );
    this.addUI(
      this.add.text(this.scale.width / 2 - 40, 415, this.t(LEMON.served), {
        fontFamily: "Arial", fontSize: "16px", color: "#555",
      }).setOrigin(0.5)
    );
    this.button(
      this.scale.width / 2 + 150, 330,
      this.t(LEMON.serve), { width: 200, height: 60 }, 0x2ecc71,
      () => this.serve()
    );
  }

  serveCup() {
    if (this.phase !== "sell") return;
    this.served = Math.min(9, this.served + 1);
    this.servedLabel.setText(`🥤 x ${this.served}`);
  }

  serve() {
    if (this.phase !== "sell") return;
    if (this.served !== this.orderCount) {
      this.speak(this.orderText);
      this.hintText.setText(this.orderText);
      this.served = 0;
      this.servedLabel.setText("🥤 x 0");
      return;
    }
    this.startPayment();
  }

  // ---- Phase: pay (multiplication quiz) ---------------------------------

  startPayment() {
    this.phase = "pay";
    this.clearUI();
    this.answer = this.orderCount * this.price;

    this.questionText = this.t(LEMON.payQuestion, {
      n: this.orderCount, p: this.price,
    });
    this.taskText.setText(this.questionText);
    this.speak(this.questionText);

    const distractors = [this.answer - 2, this.answer - 1, this.answer + 1, this.answer + 2]
      .filter((v) => v >= 0 && v !== this.answer)
      .sort(() => Math.random() - 0.5)
      .slice(0, 2);
    const options = Phaser.Utils.Array.Shuffle([
      this.answer, ...distractors,
    ]);
    options.forEach((value, i) => {
      this.button(
        250 + i * 150, 320,
        String(value), { width: 110, height: 70 }, 0xfff3bf,
        () => this.pickAnswer(value)
      );
    });
  }

  pickAnswer(value) {
    if (this.phase !== "pay") return;
    if (value !== this.answer) {
      const correction = this.t(LEMON.noPay, {
        n: this.orderCount, p: this.price, a: this.answer,
      });
      this.hintText.setText(correction);
      this.speak(correction);
      return;
    }
    this.coins += this.answer;
    this.earnedToday += this.answer;
    this.updateHud();
    this.speak(LEMON.ok[this.lang]);
    this.customerIndex += 1;
    if (this.customerIndex >= this.customersTotal) {
      this.dayEnd();
    } else {
      this.customerTimer = this.time.delayedCall(600, () => this.nextCustomer());
    }
  }

  // ---- Phase: day end ----------------------------------------------------

  dayEnd() {
    if (this.customerTimer) {
      this.customerTimer.remove(false);
      this.customerTimer = null;
    }
    this.clearUI();
    this.hintText.setText("");

    if (this.day >= TOTAL_DAYS) {
      this.phase = "over";
      this.over = true;
      const text = this.t(LEMON.win);
      this.taskText.setText(text);
      this.speak(text);
      return;
    }

    this.phase = "dayEnd";
    const summary = this.t(LEMON.dayDone, {
      d: this.day, n: this.earnedToday,
    });
    this.taskText.setText(summary);
    this.speak(summary);

    const nextDay = () => {
      this.day += 1;
      this.startDay();
    };

    if (this.coins >= UPGRADE_COST) {
      const upgrade = this.button(
        this.scale.width / 2, 340,
        `${this.t(LEMON.upgradeYes)} ${UPGRADE_COST}🪙`,
        { width: 340, height: 60 }, 0xf39c12,
        () => {
          this.coins -= UPGRADE_COST;
          this.upgrades += 1;
          this.updateHud();
          this.taskText.setText(this.t(LEMON.upgraded));
          this.speak(this.t(LEMON.upgraded));
          upgrade.rect.destroy();
          upgrade.text.destroy();
          skip.text.setText(this.t(LEMON.nextDay));
        }
      );
      const skip = this.button(
        this.scale.width / 2, 430,
        this.t(LEMON.upgradeNo), { width: 220, height: 60 }, 0x95a5a6,
        () => nextDay()
      );
    } else {
      this.button(
        this.scale.width / 2, 400,
        this.t(LEMON.nextDay), { width: 260, height: 60 }, 0x3498db,
        () => nextDay()
      );
    }
  }
}

function cap(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
