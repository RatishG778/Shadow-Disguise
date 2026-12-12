(function (SD) {
  function ShadowField(definition) {
    this.x = definition.x;
    this.y = definition.y;
    this.w = definition.w;
    this.h = definition.h;
    this.driftX = definition.driftX || 0;
    this.driftY = definition.driftY || 0;
    this.phase = definition.phase || 0;
    this.rate = definition.rate || 1;
    this.baseX = definition.x;
    this.baseY = definition.y;
  }

  ShadowField.prototype.update = function (time) {
    this.x = this.baseX + Math.sin(time * this.rate + this.phase) * this.driftX;
    this.y = this.baseY + Math.sin(time * this.rate * 0.83 + this.phase) * this.driftY;
  };

  ShadowField.prototype.draw = function (ctx, time) {
    var pulse = 0.5 + Math.sin(time * 1.5 + this.phase) * 0.06;
    ctx.save();
    ctx.fillStyle = 'rgba(69, 61, 132, ' + pulse + ')';
    ctx.shadowColor = 'rgba(113, 96, 221, .45)';
    ctx.shadowBlur = 19;
    ctx.beginPath();
    ctx.roundRect(this.x, this.y, this.w, this.h, 12);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(172, 158, 255, .36)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(195, 183, 255, .68)';
    ctx.font = '8px "DM Mono", monospace';
    ctx.fillText('DEEP SHADE', this.x + 10, this.y + 15);
    ctx.restore();
  };

  function isFullyCovered(body, shadows) {
    return SD.Collision.rectCoveredByZones(body, shadows);
  }

  SD.ShadowField = ShadowField;
  SD.Shadows = { isFullyCovered: isFullyCovered };
})(window.ShadowDisguise = window.ShadowDisguise || {});
