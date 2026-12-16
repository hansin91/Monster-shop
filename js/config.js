// Monster Shop — level configuration.
// Every level is data only: adding a level never touches game code.
//
// solution: list of groups. A group matches when the basket's total count of
// items whose id is in `ids` equals `count`. Items not in any group must be 0.
// stock: how many copies of the item appear on the shelf (must cover the
// largest possible solution, plus distractors).
// orders / labels: localized per language ("en", "fr", "de").

const SPEECH_LANGS = { en: "en-US", fr: "fr-FR", de: "de-DE" };

const THANK_YOU = {
  en: "Yum! Thank you for the order!",
  fr: "Miam ! Merci pour la commande !",
  de: "Lecker! Danke für die Bestellung!",
};

const HINT_PREFIX = { en: "Listen:", fr: "Écoute :", de: "Hör zu:" };

const LEVELS = [
  {
    level: 1,
    orders: {
      en: "I want 3 apples!",
      fr: "Je voudrais 3 pommes !",
      de: "Ich möchte 3 Äpfel!",
    },
    items: [
      {
        id: "apple_red",
        labels: { en: "red apple", fr: "pomme rouge", de: "roter Apfel" },
        glyph: "🍎",
        price: 1,
        stock: 5,
      },
      {
        id: "apple_green",
        labels: { en: "green apple", fr: "pomme verte", de: "grüner Apfel" },
        glyph: "🍏",
        price: 1,
        stock: 5,
      },
      {
        id: "cake",
        labels: { en: "cake", fr: "gâteau", de: "Kuchen" },
        glyph: "🎂",
        price: 2,
        stock: 5,
      },
    ],
    solution: [{ ids: ["apple_red", "apple_green"], count: 3 }],
  },
  {
    level: 2,
    orders: {
      en: "I want 3 red apples!",
      fr: "Je voudrais 3 pommes rouges !",
      de: "Ich möchte 3 rote Äpfel!",
    },
    items: [
      {
        id: "apple_red",
        labels: { en: "red apple", fr: "pomme rouge", de: "roter Apfel" },
        glyph: "🍎",
        price: 1,
        stock: 5,
      },
      {
        id: "apple_green",
        labels: { en: "green apple", fr: "pomme verte", de: "grüner Apfel" },
        glyph: "🍏",
        price: 1,
        stock: 5,
      },
      {
        id: "cake",
        labels: { en: "cake", fr: "gâteau", de: "Kuchen" },
        glyph: "🎂",
        price: 2,
        stock: 5,
      },
    ],
    solution: [{ ids: ["apple_red"], count: 3 }],
  },
  {
    level: 3,
    orders: {
      en: "I want 3 red apples and 2 cakes!",
      fr: "Je voudrais 3 pommes rouges et 2 gâteaux !",
      de: "Ich möchte 3 rote Äpfel und 2 Kuchen!",
    },
    items: [
      {
        id: "apple_red",
        labels: { en: "red apple", fr: "pomme rouge", de: "roter Apfel" },
        glyph: "🍎",
        price: 1,
        stock: 5,
      },
      {
        id: "apple_green",
        labels: { en: "green apple", fr: "pomme verte", de: "grüner Apfel" },
        glyph: "🍏",
        price: 1,
        stock: 5,
      },
      {
        id: "cake_big",
        labels: { en: "big cake", fr: "grand gâteau", de: "großer Kuchen" },
        glyph: "🎂",
        price: 2,
        stock: 5,
      },
      {
        id: "cake_small",
        labels: { en: "small cake", fr: "petit gâteau", de: "kleiner Kuchen" },
        glyph: "🧁",
        price: 1,
        stock: 5,
      },
    ],
    solution: [
      { ids: ["apple_red"], count: 3 },
      { ids: ["cake_big"], count: 2 },
    ],
  },
  {
    level: 4,
    orders: {
      en: "I want 3 red apples and 1 cake. Here are 5 coins!",
      fr: "Je voudrais 3 pommes rouges et 1 gâteau. Voilà 5 pièces !",
      de: "Ich möchte 3 rote Äpfel und 1 Kuchen. Hier sind 5 Münzen!",
    },
    items: [
      {
        id: "apple_red",
        labels: { en: "red apple", fr: "pomme rouge", de: "roter Apfel" },
        glyph: "🍎",
        price: 1,
        stock: 5,
      },
      {
        id: "apple_green",
        labels: { en: "green apple", fr: "pomme verte", de: "grüner Apfel" },
        glyph: "🍏",
        price: 1,
        stock: 5,
      },
      {
        id: "cake_big",
        labels: { en: "big cake", fr: "grand gâteau", de: "großer Kuchen" },
        glyph: "🎂",
        price: 2,
        stock: 5,
      },
    ],
    solution: [
      { ids: ["apple_red"], count: 3 },
      { ids: ["cake_big"], count: 1 },
    ],
    coinBudget: 5,
  },
  {
    level: 5,
    orders: {
      en: "I want 5 apples in all! Red or green, 5 apples!",
      fr: "Je voudrais 5 pommes en tout ! Rouges ou vertes, 5 pommes !",
      de: "Ich möchte 5 Äpfel insgesamt! Rote oder grüne, 5 Äpfel!",
    },
    items: [
      {
        id: "apple_red",
        labels: { en: "red apple", fr: "pomme rouge", de: "roter Apfel" },
        glyph: "🍎",
        price: 1,
        stock: 5,
      },
      {
        id: "apple_green",
        labels: { en: "green apple", fr: "pomme verte", de: "grüner Apfel" },
        glyph: "🍏",
        price: 1,
        stock: 5,
      },
      {
        id: "cake_big",
        labels: { en: "big cake", fr: "grand gâteau", de: "großer Kuchen" },
        glyph: "🎂",
        price: 2,
        stock: 5,
      },
    ],
    solution: [{ ids: ["apple_red", "apple_green"], count: 5 }],
  },
];
