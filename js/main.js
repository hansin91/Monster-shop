window.__game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game",
  width: 800,
  height: 600,
  backgroundColor: "#fdf3e0",
  scene: [LanguageScene, CharacterScene, HubScene, CountingLab, MoneyLab, WordsLab, AddingLab],
});
