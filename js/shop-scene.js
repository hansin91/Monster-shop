// Monster Shop — main game loop scene.
// One round: customer orders (spoken + written) -> child drags items into the
// basket -> taps PAY -> validate. Wrong answers never fail: the monster repeats
// the order with key words shown, and the basket resets.

class ShopScene extends Phaser.Scene {
  constructor() {
    super("ShopScene");
  }

  init() {
    this.levelIndex = 0;
    this.basket = new Map(); // itemId -> count
    this.locked = false;
    this.lang = this.registry.get("lang") || "en";
  }

  create() {
    const w = this.scale.width;
    const h = this.scale.height;

    this.add.rectangle(w / 2, h / 2, w, h, 0xfdf3e0);

    // Language switcher (top-left corner)
    const langButton = this.add
      .text(24, 24, "🌐", { fontSize: "34px" })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    langButton.on("pointerup", () => this.scene.start("LanguageScene"));

    // Monster shopkeeper (top-left)
    this.add.text(70, 70, "👾", { fontSize: "72px" }).setOrigin(0.5);

    // Order bubble (top)
    this.orderText = this.add
      .text(w / 2 + 40, 70, "", {
        fontFamily: "Arial",
        fontSize: "24px",
        color: "#333",
        align: "center",
        wordWrap: { width: w - 160 },
      })
      .setOrigin(0.5);

    // Hint row for key words (shown on a wrong answer)
    this.hintText = this.add
      .text(w / 2, 125, "", {
        fontFamily: "Arial",
        fontSize: "22px",
        color: "#c0392b",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    // Basket drop zone (right side)
    const basketX = w - 110;
    const basketY = h / 2 + 30;
    const basketW = 170;
    const basketH = 220;
    this.basketZone = this.add
      .rectangle(basketX, basketY, basketW, basketH, 0xd9a066, 0.35)
      .setStrokeStyle(3, 0xa9762f);
    this.add
      .text(basketX, basketY - basketH / 2 - 18, "🧺 Basket", {
        fontSize: "22px",
      })
      .setOrigin(0.5);
    this.basketList = this.add
      .text(basketX, basketY, "", {
        fontFamily: "Arial",
        fontSize: "26px",
        align: "center",
      })
      .setOrigin(0.5);

    // PAY button (bottom-right)
    this.payButton = this.add
      .rectangle(w - 110, h - 60, 150, 54, 0x2ecc71)
      .setStrokeStyle(3, 0x1e8449)
      .setInteractive({ useHandCursor: true });
    this.payLabel = this.add
      .text(w - 110, h - 60, "PAY", {
        fontFamily: "Arial",
        fontSize: "26px",
        color: "#fff",
        fontStyle: "bold",
      })
      .setOrigin(0.5);
    this.payButton.on("pointerup", () => this.checkout());

    // Shelf (left/center)
    this.add
      .text(w / 2 - 120, 170, "Shelf — drag into the basket!", {
        fontFamily: "Arial",
        fontSize: "20px",
        color: "#777",
      })
      .setOrigin(0.5);
    this.shelfOrigin = { x: 120, y: 230 };

    this.input.dragDistanceThreshold = 8;

    this.input.on(
      "drag",
      (pointer, obj, dragX, dragY) => obj.setPosition(dragX, dragY)
    );

    this.input.on("dragend", (pointer, obj) => {
      const inside =
        obj.x > this.basketZone.x - this.basketZone.width / 2 &&
        obj.x < this.basketZone.x + this.basketZone.width / 2 &&
        obj.y > this.basketZone.y - this.basketZone.height / 2 &&
        obj.y < this.basketZone.y + this.basketZone.height / 2;
      if (inside) {
        this.addToBasket(obj.getData("itemId"));
        obj.destroy();
      } else {
        // spring back to shelf slot
        this.tweens.add({
          targets: obj,
          x: obj.getData("homeX"),
          y: obj.getData("homeY"),
          duration: 200,
        });
      }
    });

    this.startLevel(this.levelIndex);
  }

  startLevel(index) {
    this.level = LEVELS[index];
    const order = this.level.orders[this.lang];
    this.basket = new Map();
    this.hintText.setText("");
    this.orderText.setText(order);
    this.speak(order);
    this.renderShelf();
    this.renderBasket();
  }

  renderShelf() {
    if (this.shelfItems) {
      this.shelfItems.forEach((o) => o.destroy());
    }
    this.shelfItems = [];
    const perRow = 2;
    this.level.items.forEach((item, i) => {
      const slotX = this.shelfOrigin.x + (i % perRow) * 170;
      const slotY = this.shelfOrigin.y + Math.floor(i / perRow) * 150;
      const stock = item.stock ?? 3;
      const cols = 3;
      for (let s = 0; s < stock; s++) {
        const x = slotX + (s % cols) * 40;
        const y = slotY + Math.floor(s / cols) * 44;
        const sprite = this.add
          .text(x, y, item.glyph, { fontSize: "44px" })
          .setOrigin(0.5)
          .setInteractive({ draggable: true });
        sprite.setData("itemId", item.id);
        sprite.setData("homeX", x);
        sprite.setData("homeY", y);
        this.shelfItems.push(sprite);
      }
      const label = this.add
        .text(
          slotX + cols * 20,
          slotY + 92,
          `${item.labels[this.lang]} — ${item.price}🪙`,
          { fontFamily: "Arial", fontSize: "13px", color: "#555" }
        )
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });
      label.on("pointerup", () => this.speak(item.labels[this.lang]));
    });
  }

  addToBasket(itemId) {
    this.basket.set(itemId, (this.basket.get(itemId) ?? 0) + 1);
    this.renderBasket();
  }

  renderBasket() {
    const lines = [];
    for (const [id, count] of this.basket) {
      const item = this.level.items.find((i) => i.id === id);
      lines.push(`${item.glyph} x ${count}`);
    }
    this.basketList.setText(lines.join("\n") || "—");
  }

  basketTotal() {
    let total = 0;
    for (const [id, count] of this.basket) {
      const item = this.level.items.find((i) => i.id === id);
      total += item ? item.price * count : 0;
    }
    return total;
  }

  isCorrect() {
    const inAnyGroup = new Set(
      this.level.solution.flatMap((g) => g.ids)
    );
    for (const g of this.level.solution) {
      let sum = 0;
      for (const [id, count] of this.basket) {
        if (g.ids.includes(id)) sum += count;
      }
      if (sum !== g.count) return false;
    }
    for (const [id, count] of this.basket) {
      if (!inAnyGroup.has(id) && count > 0) return false;
    }
    return true;
  }

  checkout() {
    if (this.locked) return;

    if (this.level.coinBudget !== undefined) {
      const total = this.basketTotal();
      if (total !== this.level.coinBudget) {
        this.speak(`Hmm, that costs ${total} coins. I gave you 5!`);
        this.shakeOrder();
        return;
      }
    }

    if (this.isCorrect()) {
      this.locked = true;
      this.speak(THANK_YOU[this.lang]);
      this.celebrate();
      this.time.delayedCall(1800, () => {
        this.locked = false;
        if (this.levelIndex + 1 < LEVELS.length) {
          this.levelIndex += 1;
          this.startLevel(this.levelIndex);
        } else {
          this.orderText.setText("All customers served! You win! 🎉");
          this.hintText.setText("Tap PAY to play again.");
          this.levelIndex = 0;
        }
      });
    } else {
      // Never a fail state: repeat the order, show key words, reset basket.
      const keyWords = this.level.solution
        .map((g) => {
          const names = g.ids.map(
            (id) => this.level.items.find((i) => i.id === id).labels[this.lang]
          );
          return `${g.count} ${names.join(" / ")}`;
        })
        .join(", ");
      this.hintText.setText(`${HINT_PREFIX[this.lang]} ${keyWords}!`);
      this.speak(this.level.orders[this.lang]);
      this.shakeOrder();
      this.basket = new Map();
      this.renderBasket();
      this.renderShelf();
    }
  }

  shakeOrder() {
    this.tweens.add({
      targets: this.orderText,
      x: this.orderText.x + 6,
      duration: 50,
      yoyo: true,
      repeat: 3,
    });
  }

  celebrate() {
    const glyphs = ["🎉", "⭐", "✨", "🎊", "💛"];
    for (let i = 0; i < 24; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 120 + Math.random() * 220;
      const piece = this.add
        .text(this.scale.width / 2, 150,
          glyphs[i % glyphs.length], { fontSize: "28px" })
        .setOrigin(0.5);
      this.tweens.add({
        targets: piece,
        x: piece.x + Math.cos(angle) * speed,
        y: piece.y + Math.sin(angle) * speed + 60,
        angle: Phaser.Math.Between(-90, 90),
        alpha: 0,
        duration: 1300,
        onComplete: () => piece.destroy(),
      });
    }
  }

  speak(text, lang = this.lang) {
    if (!window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = SPEECH_LANGS[lang] || "en-US";
    utterance.rate = 0.9;
    utterance.pitch = 1.2;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }
}
