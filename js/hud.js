(function (SD) {
  function HUD() {
    this.root = document.getElementById('game-hud');
    this.levelNumber = document.getElementById('hud-level-name');
    this.levelTitle = document.getElementById('hud-level-title');
    this.visibility = document.getElementById('visibility-label');
    this.visibilityIndicator = document.getElementById('visibility-indicator');
    this.detectionFill = document.getElementById('detection-fill');
    this.score = document.getElementById('score-value');
    this.timerWrap = document.getElementById('timer-wrap');
    this.timer = document.getElementById('timer-value');
    this.visibilityBox = this.visibility.parentElement;
  }

  HUD.prototype.show = function (visible) {
    this.root.classList.toggle('is-hidden', !visible);
  };

  HUD.prototype.update = function (game) {
    if (!game.level) return;
    this.levelNumber.textContent = 'LEVEL 0' + game.levelNumber;
    this.levelTitle.textContent = game.level.name.toUpperCase();
    this.visibility.textContent = game.player.hidden ? 'HIDDEN' : 'EXPOSED';
    this.visibilityBox.classList.toggle('exposed', !game.player.hidden);
    this.detectionFill.style.width = Math.round(game.detection * 100) + '%';
    this.detectionFill.style.background = game.detection > .68 ? '#ff4f68' : '#ff7885';
    this.score.textContent = String(game.score).padStart(4, '0');
    this.timerWrap.classList.toggle('is-hidden', game.level.timeLimit === null);
    if (game.level.timeLimit !== null) {
      this.timer.textContent = Math.ceil(game.remainingTime);
      this.timerWrap.classList.toggle('urgent', game.remainingTime <= 15);
    }
  };

  SD.HUD = HUD;
})(window.ShadowDisguise = window.ShadowDisguise || {});
