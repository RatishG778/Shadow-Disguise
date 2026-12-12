(function (SD) {
  function Light(definition) {
    Object.assign(this, definition);
    this.baseX = definition.x;
    this.baseY = definition.y;
    this.baseAngle = definition.angle || 0;
    this.time = 0;
    this.points = [];
  }

  Light.prototype.update = function (dt, elapsed) {
    this.time = elapsed;
    this.x = this.baseX + Math.sin(elapsed * (this.slideRate || 0) + (this.phase || 0)) * (this.slideX || 0);
    this.y = this.baseY + Math.sin(elapsed * (this.slideRate || 0) + (this.phase || 0)) * (this.slideY || 0);
    this.angle = this.baseAngle + Math.sin(elapsed * (this.sweepRate || 0) + (this.phase || 0)) * (this.sweep || 0);
    this.points = this.kind === 'cone' ? this.buildPolygon() : [];
  };

  Light.prototype.buildPolygon = function () {
    var points = [{ x: this.x, y: this.y }];
    var segments = 28;
    for (var i = 0; i <= segments; i++) {
      var angle = this.angle - this.spread + (this.spread * 2 * i / segments);
      points.push({
        x: this.x + Math.cos(angle) * this.range,
        y: this.y + Math.sin(angle) * this.range
      });
    }
    return points;
  };

  Light.prototype.touches = function (rect) {
    if (this.kind === 'cone') {
      return SD.Collision.polygonsIntersect(SD.Collision.rectPolygon(rect), this.points);
    }
    var closestX = Math.max(rect.x, Math.min(this.x, rect.x + rect.w));
    var closestY = Math.max(rect.y, Math.min(this.y, rect.y + rect.h));
    var dx = closestX - this.x, dy = closestY - this.y;
    return dx * dx + dy * dy <= this.radius * this.radius;
  };

  Light.prototype.draw = function (ctx) {
    ctx.save();
    if (this.kind === 'cone') {
      var gradient = ctx.createRadialGradient(this.x, this.y, 12, this.x, this.y, this.range);
      gradient.addColorStop(0, 'rgba(255, 221, 160, .22)');
      gradient.addColorStop(1, 'rgba(251, 184, 104, .035)');
      ctx.beginPath();
      this.points.forEach(function (point, index) {
        if (index === 0) ctx.moveTo(point.x, point.y);
        else ctx.lineTo(point.x, point.y);
      });
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 216, 158, .45)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#ffe0a2';
      ctx.shadowColor = '#ffc66f';
      ctx.shadowBlur = 14;
      ctx.fill();
    } else {
      var radial = ctx.createRadialGradient(this.x, this.y, 3, this.x, this.y, this.radius);
      radial.addColorStop(0, 'rgba(255, 226, 168, .17)');
      radial.addColorStop(.72, 'rgba(255, 201, 125, .07)');
      radial.addColorStop(1, 'rgba(255, 190, 110, 0)');
      ctx.fillStyle = radial;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 213, 147, .3)';
      ctx.stroke();
      ctx.fillStyle = '#ffdda0';
      ctx.beginPath();
      ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  function isIlluminated(body, lights) {
    return lights.some(function (light) { return light.touches(body); });
  }

  SD.Light = Light;
  SD.Lighting = { isIlluminated: isIlluminated };
})(window.ShadowDisguise = window.ShadowDisguise || {});
