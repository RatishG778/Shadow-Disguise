(function (SD) {
  document.addEventListener('DOMContentLoaded', function () {
    var canvas = document.getElementById('game-canvas');
    var hud = new SD.HUD();
    var audio = new SD.AudioController();
    var game = new SD.Game(canvas, hud, audio);
    var screens = {
      menu: document.getElementById('menu-screen'),
      instructions: document.getElementById('instructions-screen'),
      pause: document.getElementById('pause-screen'),
      result: document.getElementById('result-screen')
    };
    var soundButton = document.getElementById('sound-toggle');

    function showScreen(name) {
      Object.keys(screens).forEach(function (key) {
        screens[key].classList.toggle('is-hidden', key !== name);
      });
    }

    function showResult(eyebrow, title, copy, scoreText, primaryText, primaryAction) {
      document.getElementById('result-eyebrow').innerHTML = '<span></span> ' + eyebrow;
      document.getElementById('result-title').textContent = title;
      document.getElementById('result-copy').textContent = copy;
      document.getElementById('result-score').textContent = scoreText;
      var primary = document.getElementById('result-primary');
      primary.innerHTML = primaryText + ' <span>→</span>';
      primary.onclick = primaryAction;
      showScreen('result');
    }

    game.onStateChange = function (state) {
      if (state === 'menu') showScreen('menu');
      else if (state === 'playing') {
        Object.keys(screens).forEach(function (key) { screens[key].classList.add('is-hidden'); });
      } else if (state === 'paused') showScreen('pause');
      else if (state === 'intermission') {
        showResult('LEVEL 01 CLEAR', 'The dark was yours.', 'Training room cleared. The security grid ahead is already shifting.', '+' + game.levelScore + ' POINTS  /  TOTAL ' + game.score, 'ENTER LEVEL 02', function () {
          game.start(2);
        });
      } else if (state === 'victory') {
        showResult('MISSION COMPLETE', 'Clean extraction.', 'You crossed both facilities and vanished before the guards could close in.', 'FINAL SCORE  ' + String(game.score).padStart(4, '0'), 'PLAY AGAIN', function () {
          game.start(1);
        });
      } else if (state === 'gameover') {
        var title = game.remainingTime <= 0 && game.level.timeLimit !== null ? 'Time ran out.' : 'You were spotted.';
        showResult('MISSION FAILED', title, game.gameOverReason || 'The operation is compromised. Reset and try another route.', 'SCORE  ' + String(game.score).padStart(4, '0'), 'RETRY LEVEL', function () {
          game.restart();
        });
      }
    };

    document.getElementById('start-button').addEventListener('click', function () { game.start(1); });
    document.getElementById('instructions-button').addEventListener('click', function () { showScreen('instructions'); });
    document.getElementById('close-instructions').addEventListener('click', function () { showScreen('menu'); });
    document.getElementById('pause-button').addEventListener('click', function () { game.pause(); });
    document.getElementById('resume-button').addEventListener('click', function () { game.resume(); });
    document.getElementById('restart-button').addEventListener('click', function () { game.restart(); });
    document.getElementById('pause-restart-button').addEventListener('click', function () { game.restart(); });
    document.getElementById('result-menu').addEventListener('click', function () { game.returnToMenu(); });
    soundButton.addEventListener('click', function () {
      var enabled = audio.toggle();
      soundButton.setAttribute('aria-pressed', String(enabled));
      document.getElementById('sound-icon').textContent = enabled ? '♫' : '♩';
      document.getElementById('sound-label').textContent = enabled ? 'SOUND ON' : 'SOUND OFF';
      if (enabled) audio.play('start');
    });

    window.addEventListener('keydown', function (event) {
      var key = event.code;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].indexOf(key) !== -1) event.preventDefault();
      game.keys[key] = true;
      if (key === 'Escape') {
        if (game.state === 'playing') game.pause();
        else if (game.state === 'paused') game.resume();
      }
      if (key === 'KeyR' && (game.state === 'playing' || game.state === 'paused')) game.restart();
    });
    window.addEventListener('keyup', function (event) {
      game.keys[event.code] = false;
    });
    window.addEventListener('blur', function () {
      game.keys = Object.create(null);
      if (game.state === 'playing') game.pause();
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && game.state === 'playing') game.pause();
    });
  });
})(window.ShadowDisguise = window.ShadowDisguise || {});
