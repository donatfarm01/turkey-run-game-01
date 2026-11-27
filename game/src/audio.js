// Turkey Run — every sound is synthesized with the Web Audio API, so the
// game ships no audio files and makes no network request for sound.

const AudioFX = {
  ctx: null,
  enabled: true,
  _master: null,

  init() {
    if (this.ctx) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
      this._master = this.ctx.createGain();
      this._master.gain.value = 0.16;
      this._master.connect(this.ctx.destination);
    } catch (e) {
      this.ctx = null;
    }
  },

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  },

  _tone(freq, dur, type, slideTo, when) {
    if (!this.ctx || !this.enabled) return;
    const t0 = this.ctx.currentTime + (when || 0);
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.9, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(this._master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  },

  _noise(dur, when) {
    if (!this.ctx || !this.enabled) return;
    const t0 = this.ctx.currentTime + (when || 0);
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.5, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(gain);
    gain.connect(this._master);
    src.start(t0);
  },

  // The turkey's own voice: two quick low clucks.
  gobble() {
    this._tone(340, 0.09, 'square', 180);
    this._tone(300, 0.11, 'square', 150, 0.1);
  },
  jump() {
    this._tone(280, 0.14, 'triangle', 520);
  },
  dash() {
    this._noise(0.16);
    this._tone(500, 0.12, 'sawtooth', 900);
  },
  pickup() {
    this._tone(660, 0.08, 'sine');
    this._tone(880, 0.12, 'sine', null, 0.07);
  },
  feather() {
    this._tone(523, 0.1, 'sine');
    this._tone(659, 0.1, 'sine', null, 0.08);
    this._tone(784, 0.16, 'sine', null, 0.16);
  },
  hurt() {
    this._tone(220, 0.25, 'sawtooth', 70);
    this._noise(0.2);
  },
  hide() {
    this._tone(180, 0.2, 'sine', 90);
  },
  spotted() {
    this._tone(980, 0.1, 'square', 980);
    this._tone(980, 0.1, 'square', 980, 0.14);
  },
  click() {
    this._tone(700, 0.05, 'sine');
  },
  win() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((n, i) => this._tone(n, 0.22, 'triangle', null, i * 0.13));
  },
  caught() {
    const notes = [392, 330, 262, 196];
    notes.forEach((n, i) => this._tone(n, 0.3, 'sawtooth', null, i * 0.17));
  },
};
