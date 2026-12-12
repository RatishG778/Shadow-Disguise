(function (SD) {
  function distance(a, b) {
    var dx = b.x - a.x, dy = b.y - a.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function Guard(definition) {
    this.route = definition.route.map(function (point) { return { x: point.x, y: point.y }; });
    this.x = this.route[0].x;
    this.y = this.route[0].y;
    this.targetIndex = 1 % this.route.length;
    this.facing = definition.facing || 0;
    this.speed = definition.speed || 48;
    this.range = definition.range || 205;
    this.halfFov = definition.halfFov || 0.68;
    this.suspicion = 0;
    this.state = 'patrol';
    this.lastSeen = null;
    this.investigationTime = 0;
    this.phase = definition.phase || 0;
  }

  Guard.prototype.canSee = function (player, isHidden, obstacles) {
    if (isHidden) return false;
    var target = { x: player.x, y: player.y };
    var dx = target.x - this.x, dy = target.y - this.y;
    var range = Math.sqrt(dx * dx + dy * dy);
    if (range > this.range || range < 1) return false;
    var angle = Math.atan2(dy, dx);
    var difference = Math.atan2(Math.sin(angle - this.facing), Math.cos(angle - this.facing));
    if (Math.abs(difference) > this.halfFov) return false;
    var start = { x: this.x, y: this.y };
    return !obstacles.some(function (obstacle) {
      return SD.Collision.segmentIntersectsRect(start, target, obstacle);
    });
  };

  Guard.prototype.moveToward = function (target, dt, speed) {
    var dx = target.x - this.x, dy = target.y - this.y;
    var range = Math.sqrt(dx * dx + dy * dy);
    if (range < 2) return true;
    var step = Math.min(range, speed * dt);
    this.x += dx / range * step;
    this.y += dy / range * step;
    this.facing = Math.atan2(dy, dx);
    return range <= step + 1;
  };

  Guard.prototype.update = function (dt, player, isHidden, obstacles) {
    var seesPlayer = this.canSee(player, isHidden, obstacles);
    if (seesPlayer) {
      this.lastSeen = { x: player.x, y: player.y };
      this.state = 'alert';
      this.investigationTime = 0;
      this.suspicion = Math.min(1, this.suspicion + dt * 0.36);
    } else {
      this.suspicion = Math.max(0, this.suspicion - dt * 0.27);
      if (this.state === 'alert') {
        this.state = 'investigate';
        this.investigationTime = 3.8;
      }
    }

    if (this.state === 'alert' && this.lastSeen) {
      this.moveToward(this.lastSeen, dt, this.speed * 1.65);
    } else if (this.state === 'investigate' && this.lastSeen) {
      var arrived = this.moveToward(this.lastSeen, dt, this.speed * 1.45);
      this.investigationTime -= dt;
      if (arrived || this.investigationTime <= 0) {
        this.state = 'patrol';
        this.lastSeen = null;
      }
    } else {
      var target = this.route[this.targetIndex];
      if (this.moveToward(target, dt, this.speed)) {
        this.targetIndex = (this.targetIndex + 1) % this.route.length;
      }
    }
    return seesPlayer;
  };

  Guard.prototype.draw = function (ctx, time) {
    var alert = this.state === 'alert';
    var investigating = this.state === 'investigate';
    var angle = this.facing;
    var range = this.range;
    ctx.save();
    ctx.fillStyle = alert ? 'rgba(255,87,105,.14)' : investigating ? 'rgba(255,183,99,.09)' : 'rgba(255,88,102,.055)';
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.arc(this.x, this.y, range, angle - this.halfFov, angle + this.halfFov);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = alert ? 'rgba(255,111,125,.3)' : 'rgba(245,128,134,.13)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(angle);
    ctx.shadowColor = alert ? '#ff596d' : '#f47787';
    ctx.shadowBlur = alert ? 18 : 8;
    ctx.fillStyle = alert ? '#ff8793' : '#d87889';
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#281726';
    ctx.beginPath();
    ctx.moveTo(5, -6);
    ctx.lineTo(12, -3);
    ctx.lineTo(12, 3);
    ctx.lineTo(5, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe0a2';
    ctx.fillRect(7, -2, 4, 1.5);
    ctx.restore();

    if (alert || investigating) {
      ctx.save();
      ctx.fillStyle = alert ? '#ff7685' : '#ffc576';
      ctx.font = '10px "DM Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(alert ? '!' : '?', this.x, this.y - 20);
      ctx.restore();
    }
  };

  SD.Guard = Guard;
})(window.ShadowDisguise = window.ShadowDisguise || {});
