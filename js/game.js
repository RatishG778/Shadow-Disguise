(function (SD) {
  function Game(canvas, hud, audio) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.hud = hud;
    this.audio = audio;
    this.width = 960;
    this.height = 600;
    this.state = 'menu';
    this.levelNumber = 1;
    this.level = null;
    this.player = null;
    this.shadows = [];
    this.lights = [];
    this.guards = [];
    this.staticObstacles = [];
    this.movingObstacles = [];
    this.keys = Object.create(null);
    this.elapsed = 0;
    this.remainingTime = 0;
    this.detection = 0;
    this.score = 0;
    this.levelScore = 0;
    this.totalExposure = 0;
    this.wasHidden = false;
    this.onStateChange = function () {};
    this.lastFrame = 0;
    this.frameHandle = 0;
    this.resize();
    this.boundResize = this.resize.bind(this);
    window.addEventListener('resize', this.boundResize);
    this.draw();
    this.loop = this.loop.bind(this);
    this.frameHandle = window.requestAnimationFrame(this.loop);
  }

  Game.prototype.resize = function () {
    var ratio = window.devicePixelRatio || 1;
    var bounds = this.canvas.getBoundingClientRect();
    var width = Math.max(1, Math.round(bounds.width * ratio));
    var height = Math.max(1, Math.round(bounds.height * ratio));
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    this.ctx.setTransform(width / this.width, 0, 0, height / this.height, 0, 0);
  };

  Game.prototype.start = function (levelNumber) {
    this.levelNumber = levelNumber || 1;
    this.score = levelNumber === 2 ? this.score : 0;
    this.loadLevel(this.levelNumber);
    this.setState('playing');
    this.audio.play('start');
  };

  Game.prototype.loadLevel = function (levelNumber) {
    var definition = SD.Levels.get(levelNumber);
    this.level = definition;
    this.elapsed = 0;
    this.remainingTime = definition.timeLimit || 0;
    this.detection = 0;
    this.levelScore = 0;
    this.totalExposure = 0;
    this.wasHidden = false;
    this.player = new SD.Player(definition.start);
    this.shadows = definition.shadows.map(function (shadow) { return new SD.ShadowField(shadow); });
    this.lights = definition.lights.map(function (light) { return new SD.Light(light); });
    this.guards = definition.guards.map(function (guard) { return new SD.Guard(guard); });
    this.staticObstacles = definition.obstacles.map(function (obstacle) {
      return Object.assign({}, obstacle);
    });
    this.movingObstacles = definition.movingObstacles.map(function (obstacle) {
      var copy = Object.assign({}, obstacle);
      copy.baseX = obstacle.x;
      copy.baseY = obstacle.y;
      return copy;
    });
    this.hud.update(this);
  };

  Game.prototype.restart = function () {
    if (this.level) {
      var previousScore = this.score;
      this.loadLevel(this.levelNumber);
      if (this.levelNumber > 1) this.score = previousScore;
      this.setState('playing');
      this.audio.play('start');
    } else {
      this.start(1);
    }
  };

  Game.prototype.pause = function () {
    if (this.state !== 'playing') return;
    this.setState('paused');
    this.audio.play('pause');
  };

  Game.prototype.resume = function () {
    if (this.state === 'paused') this.setState('playing');
  };

  Game.prototype.returnToMenu = function () {
    this.level = null;
    this.player = null;
    this.setState('menu');
    this.draw();
  };

  Game.prototype.setState = function (state) {
    this.state = state;
    this.hud.show(state === 'playing' || state === 'paused');
    this.onStateChange(state);
  };

  Game.prototype.finishLevel = function () {
    this.levelScore = Math.max(100, 1200 - Math.floor(this.elapsed * 4) - Math.floor(this.detection * 180));
    this.score += this.levelScore;
    this.audio.play('exit');
    this.setState(this.levelNumber === 1 ? 'intermission' : 'victory');
  };

  Game.prototype.gameOver = function (reason) {
    if (this.state !== 'playing') return;
    this.audio.play('fail');
    this.gameOverReason = reason;
    this.setState('gameover');
  };

  Game.prototype.getObstacles = function () {
    return this.staticObstacles.concat(this.movingObstacles);
  };

  Game.prototype.update = function (dt) {
    if (this.state !== 'playing' || !this.level) return;
    this.elapsed += dt;
    if (this.level.timeLimit !== null) {
      this.remainingTime = Math.max(0, this.remainingTime - dt);
      if (this.remainingTime <= 0) {
        this.gameOver('The security window closed before you reached the exit.');
        return;
      }
    }
    this.shadows.forEach(function (shadow) { shadow.update(this.elapsed); }, this);
    this.lights.forEach(function (light) { light.update(dt, this.elapsed); }, this);
    this.movingObstacles.forEach(function (obstacle) {
      var offset = Math.sin(this.elapsed * obstacle.rate + obstacle.phase) * obstacle.amplitude;
      obstacle.x = obstacle.baseX + (obstacle.axis === 'x' ? offset : 0);
      obstacle.y = obstacle.baseY + (obstacle.axis === 'y' ? offset : 0);
    }, this);
    this.player.update(dt, this.keys, this.getObstacles());
    var body = this.player.bounds();
    var insideShadow = SD.Shadows.isFullyCovered(body, this.shadows);
    var illuminated = SD.Lighting.isIlluminated(body, this.lights);
    this.player.hidden = insideShadow && !illuminated;
    if (!this.player.hidden) this.totalExposure += dt;
    if (this.player.hidden !== this.wasHidden) {
      this.audio.play(this.player.hidden ? 'hide' : 'expose');
      this.wasHidden = this.player.hidden;
    }

    var highestDetection = 0;
    this.guards.forEach(function (guard) {
      guard.update(dt, this.player, this.player.hidden, this.getObstacles());
      highestDetection = Math.max(highestDetection, guard.suspicion);
    }, this);
    this.detection = highestDetection;
    if (this.detection >= 1) {
      this.audio.play('alert');
      this.gameOver('A guard identified you. The mission is compromised.');
      return;
    }

    if (SD.Collision.rectsOverlap(this.player.bounds(), this.level.exit)) {
      this.finishLevel();
      return;
    }
    this.hud.update(this);
  };

  Game.prototype.drawFloor = function (ctx) {
    var gradient = ctx.createLinearGradient(0, 0, 960, 600);
    gradient.addColorStop(0, '#151624');
    gradient.addColorStop(1, '#0c0e18');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 960, 600);
    ctx.strokeStyle = 'rgba(126,125,166,.055)';
    ctx.lineWidth = 1;
    for (var x = 48; x < 960; x += 48) {
      ctx.beginPath(); ctx.moveTo(x, 32); ctx.lineTo(x, 568); ctx.stroke();
    }
    for (var y = 40; y < 600; y += 40) {
      ctx.beginPath(); ctx.moveTo(32, y); ctx.lineTo(928, y); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(149,139,203,.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(31, 39, 898, 522);
    ctx.fillStyle = 'rgba(131,126,168,.38)';
    ctx.font = '8px "DM Mono", monospace';
    ctx.fillText('FACILITY  //  NIGHT SHIFT', 45, 54);
    ctx.textAlign = 'right';
    ctx.fillText('CAM 0849   •   SECURITY ACTIVE', 915, 54);
    ctx.textAlign = 'left';
  };

  Game.prototype.drawObstacle = function (ctx, obstacle, moving) {
    ctx.save();
    ctx.fillStyle = moving ? '#282738' : obstacle.type === 'console' ? '#23253a' : '#302d3b';
    ctx.strokeStyle = moving ? 'rgba(255,195,122,.45)' : 'rgba(179,170,219,.26)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = moving ? '#ffc477' : '#a9a2c2';
    ctx.fillRect(obstacle.x + 7, obstacle.y + 7, obstacle.w - 14, 2);
    ctx.fillStyle = 'rgba(9,10,19,.65)';
    ctx.fillRect(obstacle.x + 7, obstacle.y + 14, obstacle.w - 14, obstacle.h - 21);
    ctx.fillStyle = moving ? 'rgba(255,201,133,.78)' : 'rgba(179,170,219,.65)';
    ctx.font = '7px "DM Mono", monospace';
    ctx.fillText(moving ? 'DRONE' : obstacle.label, obstacle.x + 9, obstacle.y + obstacle.h - 5);
    ctx.restore();
  };

  Game.prototype.drawExit = function (ctx, time) {
    var exit = this.level.exit;
    var pulse = .65 + Math.sin(time * 3) * .18;
    ctx.save();
    ctx.shadowColor = '#76e5c4';
    ctx.shadowBlur = 12 + pulse * 8;
    ctx.fillStyle = 'rgba(54,151,126,.25)';
    ctx.strokeStyle = 'rgba(132,255,214,.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(exit.x, exit.y, exit.w, exit.h, 5);
    ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(132,255,214,.35)';
    ctx.fillRect(exit.x + 8, exit.y + 9, exit.w - 16, exit.h - 18);
    ctx.fillStyle = '#b6ffe6';
    ctx.beginPath();
    ctx.arc(exit.x + exit.w - 10, exit.y + exit.h / 2, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(171,255,227,.8)';
    ctx.font = '8px "DM Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('EXIT', exit.x + exit.w / 2, exit.y + exit.h + 12);
    ctx.restore();
  };

  Game.prototype.drawBackdrop = function (ctx) {
    this.drawFloor(ctx);
    var glow = ctx.createRadialGradient(660, 240, 20, 660, 240, 360);
    glow.addColorStop(0, 'rgba(92,75,171,.21)');
    glow.addColorStop(1, 'rgba(92,75,171,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 960, 600);
  };

  Game.prototype.draw = function () {
    var ctx = this.ctx;
    ctx.save();
    ctx.setTransform(this.canvas.width / this.width, 0, 0, this.canvas.height / this.height, 0, 0);
    if (!this.level) {
      this.drawBackdrop(ctx);
      ctx.restore();
      return;
    }
    this.drawFloor(ctx);
    this.shadows.forEach(function (shadow) { shadow.draw(ctx, this.elapsed); }, this);
    this.lights.forEach(function (light) { light.draw(ctx); });
    this.drawExit(ctx, this.elapsed);
    this.staticObstacles.forEach(function (obstacle) { this.drawObstacle(ctx, obstacle, false); }, this);
    this.movingObstacles.forEach(function (obstacle) { this.drawObstacle(ctx, obstacle, true); }, this);
    this.guards.forEach(function (guard) { guard.draw(ctx, this.elapsed); }, this);
    if (this.player) this.player.draw(ctx, this.elapsed);
    if (this.detection > .01) {
      ctx.fillStyle = 'rgba(255,63,86,' + (this.detection * .045) + ')';
      ctx.fillRect(0, 0, 960, 600);
      ctx.fillStyle = 'rgba(255,116,132,.75)';
      ctx.font = '8px "DM Mono", monospace';
      ctx.fillText('DETECTION SIGNAL ' + Math.round(this.detection * 100) + '%', 46, 78);
    }
    ctx.restore();
  };

  Game.prototype.loop = function (timestamp) {
    var dt = this.lastFrame ? Math.min((timestamp - this.lastFrame) / 1000, .05) : 0;
    this.lastFrame = timestamp;
    this.update(dt);
    this.draw();
    this.frameHandle = window.requestAnimationFrame(this.loop);
  };

  SD.Game = Game;
})(window.ShadowDisguise = window.ShadowDisguise || {});
