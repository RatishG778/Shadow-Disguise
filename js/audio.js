(function (SD) {
  function AudioController() {
    this.enabled = true;
    this.context = null;
  }

  AudioController.prototype.toggle = function () {
    this.enabled = !this.enabled;
    return this.enabled;
  };

  AudioController.prototype.play = function (kind) {
    if (!this.enabled) return;
    var AudioContextType = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextType) return;
    if (!this.context) this.context = new AudioContextType();
    if (this.context.state === 'suspended') this.context.resume();
    var now = this.context.currentTime;
    var oscillator = this.context.createOscillator();
    var gain = this.context.createGain();
    var notes = {
      start: [440, .11],
      hide: [590, .09],
      expose: [230, .15],
      alert: [170, .22],
      exit: [680, .18],
      pause: [330, .08],
      fail: [140, .3]
    };
    var note = notes[kind] || notes.start;
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(note[0], now);
    if (kind === 'exit' || kind === 'alert') {
      oscillator.frequency.exponentialRampToValueAtTime(note[0] * 1.35, now + note[1]);
    }
    gain.gain.setValueAtTime(.0001, now);
    gain.gain.exponentialRampToValueAtTime(.07, now + .012);
    gain.gain.exponentialRampToValueAtTime(.0001, now + note[1]);
    oscillator.connect(gain);
    gain.connect(this.context.destination);
    oscillator.start(now);
    oscillator.stop(now + note[1] + .02);
  };

  SD.AudioController = AudioController;
})(window.ShadowDisguise = window.ShadowDisguise || {});
