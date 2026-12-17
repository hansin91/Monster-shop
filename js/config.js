// Play Labs — configuration.
// PhET-inspired free-play learning labs localized in EN/FR/DE:
// counting, money, words and visual adding. Pure exploration —
// no economy, no scores to lose, instant language switching.

const SPEECH_LANGS = { en: "en-US", fr: "fr-FR", de: "de-DE" };

const CHARACTERS = [
  { glyph: "🐕", names: { en: "Dog", fr: "le chien", de: "Hund" } },
  { glyph: "🐈", names: { en: "Cat", fr: "le chat", de: "Katze" } },
  { glyph: "🐒", names: { en: "Monkey", fr: "le singe", de: "Affe" } },
  { glyph: "🐇", names: { en: "Rabbit", fr: "le lapin", de: "Hase" } },
];

const LAB = {
  pickBuddy: {
    en: "Choose your learning buddy!",
    fr: "Choisis ton compagnon d'apprentissage !",
    de: "Wähle deinen Lernbegleiter!",
  },
  pickLab: {
    en: "Pick a lab!",
    fr: "Choisis un atelier !",
    de: "Wähle ein Labor!",
  },
};

const UI = {
  again: { en: "AGAIN", fr: "ENCORE", de: "NOCHMAL" },
  allDone: {
    en: "All done! Great job! 🎉",
    fr: "Terminé ! Bravo ! 🎉",
    de: "Fertig! Toll gemacht! 🎉",
  },
};

const LAB_LIST = [
  {
    id: "counting", glyph: "🔢", scene: "CountingLab",
    names: { en: "Counting", fr: "Compter", de: "Zählen" },
  },
  {
    id: "money", glyph: "🪙", scene: "MoneyLab",
    names: { en: "Money", fr: "L'argent", de: "Geld" },
  },
  {
    id: "words", glyph: "🔤", scene: "WordsLab",
    names: { en: "Words", fr: "Les mots", de: "Wörter" },
  },
  {
    id: "adding", glyph: "➕", scene: "AddingLab",
    names: { en: "Adding", fr: "Additionner", de: "Addieren" },
  },
];

// NUM_WORDS[n] is the spoken/written name of the number n in each language.
const NUM_WORDS = [
  { en: "zero", fr: "zéro", de: "null" },
  { en: "one", fr: "un", de: "eins" },
  { en: "two", fr: "deux", de: "zwei" },
  { en: "three", fr: "trois", de: "drei" },
  { en: "four", fr: "quatre", de: "vier" },
  { en: "five", fr: "cinq", de: "fünf" },
  { en: "six", fr: "six", de: "sechs" },
  { en: "seven", fr: "sept", de: "sieben" },
  { en: "eight", fr: "huit", de: "acht" },
  { en: "nine", fr: "neuf", de: "neun" },
  { en: "ten", fr: "dix", de: "zehn" },
];

const COUNTING = {
  tapPrompt: {
    en: "Tap the {item} to count!",
    fr: "Tape sur les {item} pour compter !",
    de: "Tippe auf die {item} zum Zählen!",
  },
  countLine: {
    en: "{n} — {word}",
    fr: "{n} — {word}",
    de: "{n} — {word}",
  },
  wellDone: {
    en: "You counted {n}! Great job! 🎉",
    fr: "Tu en as compté {n} ! Bravo ! 🎉",
    de: "Du hast {n} gezählt! Toll gemacht! 🎉",
  },
};

const COUNT_ITEMS = [
  { glyph: "🍎", names: { en: "apples", fr: "pommes", de: "Äpfel" } },
  { glyph: "⭐", names: { en: "stars", fr: "étoiles", de: "Sterne" } },
  { glyph: "🦆", names: { en: "ducks", fr: "canards", de: "Enten" } },
  { glyph: "🐟", names: { en: "fish", fr: "poissons", de: "Fische" } },
  { glyph: "🎈", names: { en: "balloons", fr: "ballons", de: "Luftballons" } },
];

const MONEY = {
  makeTarget: {
    en: "Make {n} in the jar!",
    fr: "Fais {n} dans le bocal !",
    de: "Lege {n} ins Glas!",
  },
  oops: {
    en: "Oops, that's {n} — too many! 🙈",
    fr: "Oups, c'est {n} — trop ! 🙈",
    de: "Ups, das sind {n} — zu viele! 🙈",
  },
  undo: { en: "UNDO", fr: "ANNULER", de: "ZURÜCK" },
  perfect: {
    en: "Perfect! {n} coins! 🎉",
    fr: "Parfait ! {n} pièces ! 🎉",
    de: "Perfekt! {n} Münzen! 🎉",
  },
};

const MONEY_COINS = [1, 2, 5];

const WORDS_UI = {
  find: {
    en: "Tap the word for {glyph}!",
    fr: "Tape le mot de {glyph} !",
    de: "Tippe das Wort für {glyph}!",
  },
  yes: { en: "Yes! {word}! 🎉", fr: "Oui ! {word} ! 🎉", de: "Ja! {word}! 🎉" },
  no: {
    en: "Try again!",
    fr: "Essaie encore !",
    de: "Versuch es nochmal!",
  },
};

const WORDS = [
  { glyph: "🍎", names: { en: "apple", fr: "la pomme", de: "der Apfel" } },
  { glyph: "🍌", names: { en: "banana", fr: "la banane", de: "die Banane" } },
  { glyph: "🌻", names: { en: "flower", fr: "la fleur", de: "die Blume" } },
  { glyph: "🚗", names: { en: "car", fr: "la voiture", de: "das Auto" } },
  { glyph: "🏠", names: { en: "house", fr: "la maison", de: "das Haus" } },
  { glyph: "🌙", names: { en: "moon", fr: "la lune", de: "der Mond" } },
  { glyph: "🐠", names: { en: "fish", fr: "le poisson", de: "der Fisch" } },
  { glyph: "🧸", names: { en: "bear", fr: "l'ours", de: "der Bär" } },
  { glyph: "🦋", names: { en: "butterfly", fr: "le papillon", de: "der Schmetterling" } },
  { glyph: "🚂", names: { en: "train", fr: "le train", de: "der Zug" } },
];

const ADDING = {
  prompt: "{a} + {b} = ?",
  yes: {
    en: "Yes! {a} + {b} = {c} 🎉",
    fr: "Oui ! {a} + {b} = {c} 🎉",
    de: "Ja! {a} + {b} = {c} 🎉",
  },
  no: {
    en: "Not {n} — count them again!",
    fr: "Pas {n} — compte encore !",
    de: "Nicht {n} — zähl nochmal!",
  },
  merged: {
    en: "{n} in all!",
    fr: "{n} en tout !",
    de: "{n} zusammen!",
  },
};
