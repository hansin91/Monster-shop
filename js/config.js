// Monster Rally — racer configuration.
// The same language + math content as the shop game, delivered as questions
// with two answer gates. All question text is localized ("en", "fr", "de").

const SPEECH_LANGS = { en: "en-US", fr: "fr-FR", de: "de-DE" };

const RACE = {
  pick: {
    en: "Choose your runner!",
    fr: "Choisis ton coureur !",
    de: "Wähle deinen Läufer!",
  },
  vocab: { en: "Drive to:", fr: "Roule vers :", de: "Fahre zu:" },
  count: { en: "How many?", fr: "Combien ?", de: "Wie viele?" },
  yes: { en: "Yes!", fr: "Oui !", de: "Ja!" },
  no: { en: "No! It is", fr: "Non ! C'est", de: "Nein! Es ist" },
  ouch: {
    en: "Ouch! Jump over the crates!",
    fr: "Aïe ! Saute par-dessus les caisses !",
    de: "Aua! Spring über die Kisten!",
  },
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

const CHARACTERS = [
  { glyph: "🐕", names: { en: "Dog", fr: "le chien", de: "Hund" } },
  { glyph: "🐈", names: { en: "Cat", fr: "le chat", de: "Katze" } },
  { glyph: "🐒", names: { en: "Monkey", fr: "le singe", de: "Affe" } },
  { glyph: "🐇", names: { en: "Rabbit", fr: "le lapin", de: "Hase" } },
];

const MENU = {
  pick: { en: "Choose a game!", fr: "Choisis un jeu !", de: "Wähle ein Spiel!" },
  dash: { en: "Monster Dash", fr: "Monster Dash", de: "Monster Dash" },
  lemon: { en: "Lemonade Stand", fr: "Le stand de limonade", de: "Der Limonadenstand" },
};

const LEMON = {
  day: { en: "Day", fr: "Jour", de: "Tag" },
  supplies: {
    en: "Buy for the stand:",
    fr: "Achète pour le stand :",
    de: "Kaufe für den Stand:",
  },
  buyItem: {
    en: "{n} {item}",
    fr: "{n} {item}",
    de: "{n} {item}",
  },
  coins: { en: "coins", fr: "pièces", de: "Münzen" },
  buyButton: { en: "BUY", fr: "ACHETER", de: "KAUFEN" },
  priceTitle: {
    en: "Set your price per cup!",
    fr: "Fixe ton prix par verre !",
    de: "Lege deinen Preis pro Becher fest!",
  },
  done: { en: "DONE", fr: "PRÊT", de: "FERTIG" },
  want: {
    en: "I want {n} cups of lemonade!",
    fr: "Je voudrais {n} verres de limonade !",
    de: "Ich möchte {n} Becher Limonade!",
  },
  served: { en: "Cups served", fr: "Verres servis", de: "Becher serviert" },
  serve: { en: "SERVE", fr: "SERVIR", de: "SERVIEREN" },
  payQuestion: {
    en: "{n} x {p} coins = ?",
    fr: "{n} x {p} pièces = ?",
    de: "{n} x {p} Münzen = ?",
  },
  noPay: {
    en: "No! {n} x {p} = {a}",
    fr: "Non ! {n} x {p} = {a}",
    de: "Nein! {n} x {p} = {a}",
  },
  dayDone: {
    en: "Day {d} finished! You earned {n} coins!",
    fr: "Jour {d} terminé ! Tu as gagné {n} pièces !",
    de: "Tag {d} beendet! Du hast {n} Münzen verdient!",
  },
  nextDay: { en: "NEXT DAY", fr: "JOUR SUIVANT", de: "NÄCHSTER TAG" },
  win: {
    en: "Your stand is famous! You win! 🏆 Tap to play again.",
    fr: "Ton stand est célèbre ! Tu as gagné ! 🏆 Tape pour rejouer.",
    de: "Dein Stand ist berühmt! Du hast gewonnen! 🏆 Tippe für ein neues Spiel.",
  },
};

const LEMON_ITEMS = [
  { id: "lemon", glyph: "🍋", names: { en: "lemons", fr: "citrons", de: "Zitronen" }, cost: 2 },
  { id: "sugar", glyph: "🍬", names: { en: "sugars", fr: "sucres", de: "Zucker" }, cost: 1 },
  { id: "ice", glyph: "🧊", names: { en: "ice cubes", fr: "glaçons", de: "Eiswürfel" }, cost: 1 },
  { id: "cup", glyph: "🥤", names: { en: "cups", fr: "gobelets", de: "Becher" }, cost: 1 },
];

const RACE_WORDS = [
  { glyph: "🍎", labels: { en: "red apple", fr: "pomme rouge", de: "roter Apfel" } },
  { glyph: "🍏", labels: { en: "green apple", fr: "pomme verte", de: "grüner Apfel" } },
  { glyph: "🎂", labels: { en: "cake", fr: "gâteau", de: "Kuchen" } },
  { glyph: "🧁", labels: { en: "cupcake", fr: "petit gâteau", de: "kleiner Kuchen" } },
];
