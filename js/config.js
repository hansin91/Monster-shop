// Monster Rally — racer configuration.
// The same language + math content as the shop game, delivered as questions
// with two answer gates. All question text is localized ("en", "fr", "de").

const SPEECH_LANGS = { en: "en-US", fr: "fr-FR", de: "de-DE" };

const RACE = {
  vocab: { en: "Drive to:", fr: "Roule vers :", de: "Fahre zu:" },
  count: { en: "How many?", fr: "Combien ?", de: "Wie viele?" },
  yes: { en: "Yes!", fr: "Oui !", de: "Ja!" },
  no: { en: "No! It is", fr: "Non ! C'est", de: "Nein! Es ist" },
  win: {
    en: "You win! Tap to race again.",
    fr: "Tu as gagné ! Tape pour rejouer.",
    de: "Du hast gewonnen! Tippe für ein neues Rennen.",
  },
  lose: {
    en: "The monster wins! Tap to try again.",
    fr: "Le monstre gagne ! Tape pour réessayer.",
    de: "Das Monster gewinnt! Tippe für einen neuen Versuch.",
  },
};

const RACE_WORDS = [
  { glyph: "🍎", labels: { en: "red apple", fr: "pomme rouge", de: "roter Apfel" } },
  { glyph: "🍏", labels: { en: "green apple", fr: "pomme verte", de: "grüner Apfel" } },
  { glyph: "🎂", labels: { en: "cake", fr: "gâteau", de: "Kuchen" } },
  { glyph: "🧁", labels: { en: "cupcake", fr: "petit gâteau", de: "kleiner Kuchen" } },
];
