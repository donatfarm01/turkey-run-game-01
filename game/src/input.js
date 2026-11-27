// Turkey Run — keyboard and mouse input, with edge detection so a jump
// fires once per press and a held key never double-fires.

const Input = {
  keys: {},
  pressed: {},
  mouse: { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 },
  _handlers: [],

  init(canvas) {
    const down = (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (!this.keys[e.code]) this.pressed[e.code] = true;
      this.keys[e.code] = true;
      AudioFX.init();
      AudioFX.resume();
    };
    const up = (e) => {
      this.keys[e.code] = false;
    };
    const move = (e) => {
      const r = canvas.getBoundingClientRect();
      const sx = canvas.width / r.width;
      const sy = canvas.height / r.height;
      this.mouse.x = (e.clientX - r.left) * sx;
      this.mouse.y = (e.clientY - r.top) * sy;
    };
    const click = (e) => {
      move(e);
      this.mouse.clicked = true;
      this.mouse.clickX = this.mouse.x;
      this.mouse.clickY = this.mouse.y;
      AudioFX.init();
      AudioFX.resume();
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    canvas.addEventListener('mousemove', move);
    canvas.addEventListener('click', click);
    this._handlers = [down, up, move, click];
  },

  // True only on the frame the key went down.
  wasPressed(code) {
    return !!this.pressed[code];
  },

  down(code) {
    return !!this.keys[code];
  },

  jumpPressed() {
    return this.wasPressed('Space') || this.wasPressed('ArrowUp') || this.wasPressed('KeyW');
  },

  slideHeld() {
    return this.down('ArrowDown') || this.down('KeyS');
  },

  dashPressed() {
    return this.wasPressed('ShiftLeft') || this.wasPressed('ShiftRight') || this.wasPressed('KeyX');
  },

  hidePressed() {
    return this.wasPressed('KeyH');
  },

  restartPressed() {
    return this.wasPressed('KeyR');
  },

  pausePressed() {
    return this.wasPressed('KeyP') || this.wasPressed('Escape');
  },

  mutePressed() {
    return this.wasPressed('KeyM');
  },

  // Consume the click so a menu button cannot fire twice.
  takeClick() {
    if (!this.mouse.clicked) return null;
    this.mouse.clicked = false;
    return { x: this.mouse.clickX, y: this.mouse.clickY };
  },

  endFrame() {
    this.pressed = {};
    this.mouse.clicked = false;
  },
};
