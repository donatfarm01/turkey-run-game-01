// Turkey Run — the game itself: state machine, loop, collisions, scoring,
// the demo scenes the screenshots are taken from, and a self-playing
// autopilot used to prove the run is winnable end to end.

const Game = {
  canvas: null,
  ctx: null,
  state: 'title', // title | playing | paused | caught | escaped
  turkey: null,
  farmer: null,
  world: null,
  stage: null,
  score: 0,
  lives: CFG.START_LIVES,
  corn: 0,
  feathers: 0,
  best: 0,
  time: 0,
  lastTs: 0,
  seed: 20261127,
  autopilot: false,
  demo: null,
  titleButton: null,
  endButton: null,
  _raf: 0,
};

function resetRun(seed) {
  Game.turkey = createTurkey();
  Game.farmer = createFarmer();
  Game.world = createWorld(seed === undefined ? (Date.now() % 100000) : seed);
  Game.stage = CFG.STAGES[0];
  Game.score = 0;
  Game.lives = CFG.START_LIVES;
  Game.corn = 0;
  Game.feathers = 0;
  Game.time = 0;
  Game.world.nextSpawnAt = 420;
}

function startGame(seed) {
  resetRun(seed);
  Game.state = 'playing';
  AudioFX.init();
  AudioFX.resume();
  AudioFX.gobble();
}

// One fixed step of simulation: input, turkey, farmer, world, collisions.
function stepGame(dt) {
  const t = Game.turkey;
  const f = Game.farmer;
  const w = Game.world;

  if (Game.autopilot) autopilotThink();

  updateTurkey(t, dt, {
    nearHaybale: (x) => nearHaybale(w, x),
    hideTurkeyIn: (b) => hideTurkeyIn(w, b),
  });

  // Running speed: base run plus the dash burst.
  const speed = CFG.RUN_SPEED + (t.dashT > 0 ? CFG.DASH_SPEED - CFG.RUN_SPEED : 0);
  const prevDistance = w.distance;
  updateWorld(w, dt, speed);
  Game.stage = stageAt(w.distance);
  // Distance score: two points a metre, so a full escape is worth 2000.
  Game.score += Math.floor((w.distance - prevDistance) * CFG.DISTANCE_SCORE_PER_METRE);
  updateFarmer(f, dt, t, Game.stage, w);

  const tBox = turkeyBox(t);

  // Obstacles: a hit costs a life (and a shove back for the farmer);
  // a clean pass over one is worth a little score.
  for (const ob of w.obstacles) {
    if (!ob.passed && ob.x + ob.w < t.x) {
      ob.passed = true;
      Game.score += 10;
    }
    if (t.hidden || ob.kind === 'haybale') continue;
    if (boxesOverlap(tBox, obstacleBox(ob))) {
      if (turkeyHit(t)) {
        Game.lives -= 1;
        farmerShoveBack(f, 170);
        if (Game.lives <= 0) {
          endRun(false);
          return;
        }
      }
    }
  }

  // The farmer catching up ends a life the same way.
  if (!t.hidden && f.gap <= CFG.FARMER_CATCH_GAP && t.invT <= 0) {
    if (turkeyHit(t)) {
      Game.lives -= 1;
      farmerShoveBack(f, 200);
      if (Game.lives <= 0) {
        endRun(false);
        return;
      }
    }
  }

  // Pickups.
  for (const p of w.pickups) {
    if (p.taken) continue;
    const dx = p.x - (t.x + t.w / 2);
    const dy = p.y - (t.y + t.h / 2);
    if (dx * dx + dy * dy < (p.r + 34) * (p.r + 34)) {
      p.taken = true;
      if (p.kind === 'corn') {
        Game.score += CFG.PICKUPS.corn.score;
        Game.corn += 1;
        AudioFX.pickup();
      } else if (p.kind === 'feather') {
        Game.score += CFG.PICKUPS.feather.score;
        Game.feathers += 1;
        AudioFX.feather();
      } else if (p.kind === 'pie') {
        Game.score += CFG.PICKUPS.pie.score;
        t.shieldT = 300;
        AudioFX.feather();
      }
    }
  }

  // Escape: 1000 metres and the woods are reached.
  if (w.distance >= CFG.ESCAPE_DISTANCE) {
    endRun(true);
  }
}

function endRun(won) {
  Game.state = won ? 'escaped' : 'caught';
  Game.best = Math.max(Game.best, Game.score);
  try {
    const saved = Number(window.localStorage.getItem('turkey-run-best') || 0);
    Game.best = Math.max(Game.best, saved);
    window.localStorage.setItem('turkey-run-best', String(Game.best));
  } catch (e) {
    // Storage may be unavailable (file://, private mode): best stays in memory.
  }
  if (won) AudioFX.win();
  else AudioFX.caught();
}

// The autopilot: jump when an obstacle is close, slide under a low one,
// dash when the farmer is breathing down the turkey's neck. It plays the
// same inputs a person would, through the same update path.
function autopilotThink() {
  const t = Game.turkey;
  const w = Game.world;
  const f = Game.farmer;
  if (t.hidden) {
    if (f.gap > 200) {
      // The farmer drifted off: slip out of the hay.
      t.hidden = false;
      t.hiddenT = 0;
      w.hiddenBale = null;
    }
    return;
  }
  let nearest = null;
  for (const ob of w.obstacles) {
    if (ob.x + ob.w < t.x) continue;
    if (ob.kind === 'haybale') continue;
    if (!nearest || ob.x < nearest.x) nearest = ob;
  }
  if (nearest) {
    const gap = nearest.x - (t.x + t.w);
    if (nearest.kind === 'pot' && gap < 90 && t.onGround) {
      // Slide under the pot's steam.
      Input.keys.ArrowDown = true;
      window.setTimeout(() => {
        Input.keys.ArrowDown = false;
      }, 120);
    } else if (gap < 120 && t.onGround) {
      Input.pressed.Space = true;
    } else if (gap < 60 && !t.onGround && t.jumps < 2) {
      Input.pressed.Space = true;
    }
    if (nearest.kind === 'knife' && gap < 150 && t.dashCooldown <= 0) {
      Input.pressed.ShiftLeft = true;
    }
  }
  if (f.gap < 80 && t.dashCooldown <= 0) Input.pressed.ShiftLeft = true;
  const bale = nearHaybale(w, t.x);
  if (bale && f.gap < 120 && t.onGround) Input.pressed.KeyH = true;
}

// ---- demo scenes: fixed, seeded states for the screenshots -----------

function demoScene(name) {
  resetRun(Game.seed);
  Game.state = 'playing';
  if (name === 'title') {
    Game.state = 'title';
    Game.world.distance = 0;
    return;
  }
  if (name === 'play') {
    // Mid-run in the farmyard: turkey mid-jump over a fence, farmer close.
    Game.world.distance = 120;
    Game.world.scroll = 120 * 2.6;
    Game.turkey.y = CFG.GROUND_Y - 64 - 70;
    Game.turkey.vy = -4;
    Game.turkey.onGround = false;
    Game.farmer.gap = 110;
    Game.farmer.spotted = true;
    Game.farmer.spottedT = 70;
    Game.score = 340;
    Game.corn = 6;
    Game.world.obstacles = [
      { kind: 'fence', x: 300, y: CFG.GROUND_Y - 74, w: 26, h: 74, distance: 130, phase: 0, swingT: 0, passed: false },
      { kind: 'crate', x: 520, y: CFG.GROUND_Y - 52, w: 52, h: 52, distance: 180, phase: 1, swingT: 0, passed: false },
      { kind: 'haybale', x: 700, y: CFG.GROUND_Y - 58, w: 64, h: 58, distance: 240, phase: 2, swingT: 0, passed: false },
    ];
    Game.world.pickups = [
      { kind: 'corn', x: 330, y: CFG.GROUND_Y - 130, r: 13, taken: false },
      { kind: 'corn', x: 380, y: CFG.GROUND_Y - 150, r: 13, taken: false },
      { kind: 'feather', x: 560, y: CFG.GROUND_Y - 190, r: 12, taken: false },
    ];
    return;
  }
  if (name === 'kitchen') {
    // Deep in the kitchen stage: the oven roaring, the knife swinging.
    Game.world.distance = 1800;
    Game.world.scroll = 1800 * 2.6;
    Game.stage = CFG.STAGES[2];
    Game.turkey.y = CFG.GROUND_Y - 64 - 30;
    Game.turkey.vy = -6;
    Game.turkey.onGround = false;
    Game.farmer.gap = 150;
    Game.score = 4950;
    Game.corn = 24;
    Game.feathers = 2;
    Game.lives = 2;
    Game.world.obstacles = [
      { kind: 'oven', x: 330, y: CFG.GROUND_Y - 78, w: 96, h: 78, distance: 1810, phase: 0, swingT: 0, passed: false },
      { kind: 'knife', x: 560, y: CFG.GROUND_Y - 92, w: 20, h: 92, distance: 1850, phase: 0, swingT: 40, passed: false },
      { kind: 'pot', x: 700, y: CFG.GROUND_Y - 46, w: 66, h: 46, distance: 1890, phase: 0, swingT: 0, passed: false },
    ];
    Game.world.pickups = [
      { kind: 'corn', x: 420, y: CFG.GROUND_Y - 140, r: 13, taken: false },
      { kind: 'pie', x: 620, y: CFG.GROUND_Y - 110, r: 14, taken: false },
    ];
    return;
  }
  if (name === 'escaped' || name === 'caught') {
    Game.state = name;
    Game.score = name === 'escaped' ? 5120 : 1730;
    Game.world.distance = name === 'escaped' ? 2400 : 412;
    Game.corn = name === 'escaped' ? 38 : 15;
    Game.feathers = name === 'escaped' ? 4 : 1;
    Game.best = Game.score;
    Game.lives = name === 'escaped' ? 2 : 0;
    return;
  }
}

// ---- rendering -------------------------------------------------------

function drawFrame() {
  const ctx = Game.ctx;
  const stage = Game.stage || CFG.STAGES[0];
  Render.drawSky(ctx, stage, Game.world.scroll);
  Render.drawBackdrop(ctx, stage, Game.world.scroll, Game.world.distance);
  Render.drawGround(ctx, stage, Game.world.scroll);

  // Pickups under the obstacles, obstacles over the ground.
  for (const p of Game.world.pickups) Render.drawPickup(ctx, p, Game.time);
  for (const ob of Game.world.obstacles) Render.drawObstacle(ctx, ob, Game.time);

  // The farmer runs behind the turkey; the turkey is drawn over him.
  Render.drawFarmer(ctx, Game.farmer, Game.turkey.x, Game.time);
  Render.drawTurkey(ctx, Game.turkey, Game.time);

  if (Game.state === 'playing' || Game.state === 'paused') Render.drawHud(ctx, Game);
  if (Game.state === 'title') Game.titleButton = Render.drawTitle(ctx, Game, Game.time);
  if (Game.state === 'paused') Render.drawPaused(ctx);
  if (Game.state === 'caught' || Game.state === 'escaped') {
    Game.endButton = Render.drawEnd(ctx, Game);
  }

  // A hook for headless playtests: the live state as text in the page.
  const hook = document.getElementById('test-hook');
  if (hook) {
    hook.textContent = JSON.stringify({
      state: Game.state,
      score: Game.score,
      distance: Math.floor(Game.world.distance),
      lives: Game.lives,
      corn: Game.corn,
      stage: Game.stage.name,
      farmerGap: Math.round(Game.farmer.gap),
    });
  }
}

// ---- main loop -------------------------------------------------------

function frame(ts) {
  const dt = Math.min(3, (ts - Game.lastTs) / 16.667 || 1);
  Game.lastTs = ts;
  Game.time += dt * 16.667;

  if (Input.mutePressed()) AudioFX.toggle();
  if (Input.pausePressed() && (Game.state === 'playing' || Game.state === 'paused')) {
    Game.state = Game.state === 'playing' ? 'paused' : 'playing';
    AudioFX.click();
  }

  const click = Input.takeClick();
  if (Game.state === 'title') {
    if (Input.jumpPressed() || (click && Game.titleButton && clickIn(click, Game.titleButton))) {
      startGame();
    }
  } else if (Game.state === 'playing') {
    stepGame(dt);
  } else if (Game.state === 'paused') {
    if (click) Game.state = 'playing';
  } else if (Game.state === 'caught' || Game.state === 'escaped') {
    if (Input.restartPressed() || (click && Game.endButton && clickIn(click, Game.endButton))) {
      startGame();
    }
  }

  drawFrame();
  Input.endFrame();
  Game._raf = requestAnimationFrame(frame);
}

function clickIn(click, btn) {
  return click.x >= btn.x && click.x <= btn.x + btn.w && click.y >= btn.y && click.y <= btn.y + btn.h;
}

function boot() {
  Game.canvas = document.getElementById('game');
  Game.ctx = Game.canvas.getContext('2d');
  Input.init(Game.canvas);
  try {
    Game.best = Number(window.localStorage.getItem('turkey-run-best') || 0);
  } catch (e) {
    Game.best = 0;
  }
  const params = new URLSearchParams(window.location.search);
  Game.demo = params.get('demo');
  Game.autopilot = params.get('autoplay') === '1';
  const seedParam = params.get('seed');
  if (seedParam) Game.seed = Number(seedParam) || Game.seed;
  resetRun(Game.seed);
  if (Game.autopilot) {
    // Headless self-play: start at once so the run can be watched
    // end to end with no human at the keyboard.
    startGame(Game.seed);
  }
  if (Game.demo) {
    demoScene(Game.demo);
    if (Game.demo === 'play' || Game.demo === 'kitchen') {
      // Freeze the demo mid-action: one rendered frame, no simulation.
      Game.state = 'playing';
      drawFrame();
      return;
    }
    drawFrame();
    return;
  }
  Game._raf = requestAnimationFrame(frame);
}

window.addEventListener('DOMContentLoaded', boot);
