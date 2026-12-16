new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game",
  width: 800,
  height: 600,
  backgroundColor: "#9ecf6b",
  scene: [LanguageScene, CharacterScene, DashScene],
});
