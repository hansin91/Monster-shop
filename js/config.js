// Lemonade Tycoon — configuration.
// Day-based business loop localized in EN/FR/DE: weather, locations
// (suburbs → city → stadium), stand upgrades, supplies, customers.

const SPEECH_LANGS = { en: "en-US", fr: "fr-FR", de: "de-DE" };

const CHARACTERS = [
  { glyph: "🐕", names: { en: "Dog", fr: "le chien", de: "Hund" } },
  { glyph: "🐈", names: { en: "Cat", fr: "le chat", de: "Katze" } },
  { glyph: "🐒", names: { en: "Monkey", fr: "le singe", de: "Affe" } },
  { glyph: "🐇", names: { en: "Rabbit", fr: "le lapin", de: "Hase" } },
];

const LEMON = {
  day: { en: "Day", fr: "Jour", de: "Tag" },
  shopkeeper: {
    en: "Choose your shopkeeper!",
    fr: "Choisis ton commerçant !",
    de: "Wähle deinen Händler!",
  },
  supplies: {
    en: "Buy for the stand:",
    fr: "Achète pour le stand :",
    de: "Kaufe für den Stand:",
  },
  buyItem: { en: "{n} {item}", fr: "{n} {item}", de: "{n} {item}" },
  coins: { en: "coins", fr: "pièces", de: "Münzen" },
  buyButton: { en: "BUY", fr: "ACHETER", de: "KAUFEN" },
  ok: { en: "Great!", fr: "Bravo !", de: "Super!" },
  retryList: { en: "No! Buy:", fr: "Non ! Achète :", de: "Nein! Kaufe:" },
  priceTitle: {
    en: "Set your price per cup!",
    fr: "Fixe ton prix par verre !",
    de: "Lege deinen Preis pro Becher fest!",
  },
  priceHintSunny: {
    en: "It's hot and sunny! Lemonade sells well — you can charge more!",
    fr: "Il fait chaud et soleil ! La limonade se vend bien — tu peux charger plus !",
    de: "Es ist heiß und sonnig! Limonade verkauft sich gut — du kannst mehr verlangen!",
  },
  priceHintCloudy: {
    en: "It's a cloudy day. Not too many customers.",
    fr: "Le temps est nuageux. Pas trop de clients.",
    de: "Es ist bewölkt. Nicht so viele Kunden.",
  },
  priceHintRainy: {
    en: "It's raining! Fewer customers — keep your price low!",
    fr: "Il pleut ! Moins de clients — garde un prix bas !",
    de: "Es regnet! Weniger Kunden — halte den Preis niedrig!",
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
  upgradeOffer: {
    en: "Upgrade your stand for {c} coins? More customers will come!",
    fr: "Améliore ton stand pour {c} pièces ? Plus de clients viendront !",
    de: "Deinen Stand für {c} Münzen verbessern? Mehr Kunden kommen!",
  },
  upgradeYes: { en: "UPGRADE", fr: "AMÉLIORER", de: "VERBESSERT" },
  upgradeNo: { en: "SKIP", fr: "PASSER", de: "ÜBERSPRINGEN" },
  upgraded: {
    en: "Stand upgraded! 🎉",
    fr: "Stand amélioré ! 🎉",
    de: "Stand verbessert! 🎉",
  },
  nextDay: { en: "NEXT DAY", fr: "JOUR SUIVANT", de: "NÄCHSTER TAG" },
  win: {
    en: "Your stand is famous at the stadium! You win! 🏆 Tap to play again.",
    fr: "Ton stand est célèbre au stade ! Tu as gagné ! 🏆 Tape pour rejouer.",
    de: "Dein Stand ist im Stadion berühmt! Du hast gewonnen! 🏆 Tippe für ein neues Spiel.",
  },
};

const WEATHERS = [
  { id: "sunny", glyph: "☀️", bonus: 2, chance: 0.5 },
  { id: "cloudy", glyph: "☁️", bonus: 0, chance: 0.3 },
  { id: "rainy", glyph: "🌧️", bonus: -1, chance: 0.2 },
];

const LOCATIONS = [
  {
    names: { en: "Suburbs", fr: "la banlieue", de: "die Vorstadt" },
    bonus: 0, lastDay: 2,
  },
  {
    names: { en: "the City", fr: "la ville", de: "die Stadt" },
    bonus: 1, lastDay: 4,
  },
  {
    names: { en: "the Stadium", fr: "le stade", de: "das Stadion" },
    bonus: 2, lastDay: 5,
  },
];

const UPGRADE_COST = 15;
const TOTAL_DAYS = 5;

const LEMON_ITEMS = [
  { id: "lemon", glyph: "🍋", names: { en: "lemons", fr: "citrons", de: "Zitronen" }, cost: 2 },
  { id: "sugar", glyph: "🍬", names: { en: "sugars", fr: "sucres", de: "Zucker" }, cost: 1 },
  { id: "ice", glyph: "🧊", names: { en: "ice cubes", fr: "glaçons", de: "Eiswürfel" }, cost: 1 },
  { id: "cup", glyph: "🥤", names: { en: "cups", fr: "gobelets", de: "Becher" }, cost: 1 },
];
