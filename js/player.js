(function (SD) {
  function Player(position) {
    this.x = position.x;
    this.y = position.y;
    this.width = 20;
    this.height = 28;
    this.speed = 190;
    this.hidden = false;
    this.facing = 1;
    this.stepTime = 0;
  }

  Player.prototype.bounds = function () {
    return { x: this.x - this.width / 2, y: this.y - this.height / 2, w: this.width, h: this.height };
  };

  Player.prototype.update = function (dt, keys, obstacles) {
    var horizontal = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
    var vertical = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
    if (horizontal && vertical) {
      horizontal *= Math.SQRT1_2;
      vertical *= Math.SQRT1_2;
    }
    if (horizontal) this.facing = horizontal > 0 ? 1 : -1;
    if (horizontal || vertical) this.stepTime += dt * 10;

    var distance = this.speed * dt;
    var steps = Math.max(1, Math.ceil(distance / 4));
    var stepX = horizontal * distance / steps;
    var stepY = vertical * distance / steps;
    for (var i = 0; i < steps; i++) {
      this.x += stepX;
      if (this.collides(obstacles)) this.x -= stepX;
      this.y += stepY;
      if (this.collides(obstacles)) this.y -= stepY;
    }
    this.x = Math.max(31 + this.width / 2, Math.min(929 - this.width / 2, this.x));
    this.y = Math.max(39 + this.height / 2, Math.min(561 - this.height / 2, this.y));
  };

  Player.prototype.collides = function (obstacles) {
    var bounds = this.bounds();
    return obstacles.some(function (obstacle) { return SD.Collision.rectsOverlap(bounds, obstacle); });
  };

  Player.prototype.draw = function (ctx, time) {
    var bob = Math.sin(this.stepTime) * 1.2;
    var x = this.x, y = this.y + bob;
    ctx.save();
    ctx.translate(x, y);
    if (this.facing < 0) ctx.scale(-1, 1);
    ctx.shadowColor = this.hidden ? 'rgba(161,143,255,.8)' : 'rgba(255,195,112,.55)';
    ctx.shadowBlur = this.hidden ? 17 : 10;
    ctx.fillStyle = '#d9d3ff';
    ctx.beginPath();
    ctx.arc(0, -9, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = this.hidden ? '#9c8bf2' : '#f0b968';
    ctx.beginPath();
    ctx.moveTo(-7, -2);
    ctx.quadraticCurveTo(-9, 2, -8, 11);
    ctx.lineTo(-5, 12);
    ctx.lineTo(-3, 5);
    ctx.lineTo(0, 12);
    ctx.lineTo(3, 5);
    ctx.lineTo(6, 12);
    ctx.lineTo(9, 11);
    ctx.quadraticCurveTo(8, 2, 6, -2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#211e39';
    ctx.fillRect(2, -11, 2, 2);
    ctx.restore();
  };

  SD.Player = Player;
})(window.ShadowDisguise = window.ShadowDisguise || {});
