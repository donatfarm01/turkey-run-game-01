// Turkey Run — the turkey: run, jump (twice in the air), slide under
// low hazards, dash forward, and hide in a haybale when the farmer is near.

function createTurkey() {
  return {
    // Screen position: the turkey stays near the left third while the
    // world scrolls past it.
    x: 210,
    y: CFG.GROUND_Y - 64,
    w: 52,
    h: 64,
    vy: 0,
    onGround: true,
    jumps: 0,
    sliding: false,
    slideT: 0,
    dashT: 0,
    dashCooldown: 0,
    hidden: false,
    hiddenT: 0,
    shieldT: 0,
    invT: 0,
    bob: 0,
  };
}

// The turkey's collision box: smaller than its drawn body while sliding.
function turkeyBox(t) {
  if (t.sliding) return { x: t.x + 2, y: t.y + 30, w: t.w - 4, h: t.h - 30 };
  return { x: t.x + 6, y: t.y + 4, w: t.w - 12, h: t.h - 6 };
}

function updateTurkey(t, dt, world) {
  t.bob += dt;
  if (t.invT > 0) t.invT -= dt;
  if (t.shieldT > 0) t.shieldT -= dt;
  if (t.dashCooldown > 0) t.dashCooldown -= dt;
  if (t.hiddenT > 0) {
    t.hiddenT -= dt;
    if (t.hiddenT <= 0) t.hidden = false;
  }

  // Dash: a burst of speed with a cooldown, and a free pass through a
  // swinging knife's arc.
  if (Input.dashPressed() && t.dashCooldown <= 0 && !t.hidden) {
    t.dashT = CFG.DASH_TIME;
    t.dashCooldown = CFG.DASH_COOLDOWN;
    AudioFX.dash();
  }
  if (t.dashT > 0) t.dashT -= dt;

  // Jump, and one more jump in the air.
  if (Input.jumpPressed() && !t.hidden) {
    if (t.onGround) {
      t.vy = CFG.JUMP_VELOCITY;
      t.onGround = false;
      t.jumps = 1;
      AudioFX.jump();
    } else if (t.jumps < 2) {
      t.vy = CFG.DOUBLE_JUMP_VELOCITY;
      t.jumps = 2;
      AudioFX.jump();
    }
  }

  // Slide: low profile under pots and barrels, only on the ground.
  t.sliding = Input.slideHeld() && t.onGround && !t.hidden;
  if (t.sliding && t.slideT <= 0) t.slideT = CFG.SLIDE_TIME;
  if (t.slideT > 0) t.slideT -= dt;

  // Gravity and landing.
  t.vy += CFG.GRAVITY;
  t.y += t.vy;
  const floor = CFG.GROUND_Y - t.h;
  if (t.y >= floor) {
    t.y = floor;
    t.vy = 0;
    t.onGround = true;
    t.jumps = 0;
  } else {
    t.onGround = false;
  }

  // Hide: only beside a haybale, only while standing still on the ground.
  if (Input.hidePressed() && t.onGround && !t.hidden) {
    const bale = world.nearHaybale(t.x);
    if (bale) {
      t.hidden = true;
      t.hiddenT = 200;
      world.hideTurkeyIn(bale);
      AudioFX.hide();
    }
  }
  return t;
}

// A hit costs a life unless the turkey is shielded, dashing through, or
// briefly invulnerable after the last hit.
function turkeyHit(t) {
  if (t.invT > 0 || t.shieldT > 0 || t.dashT > 0 || t.hidden) return false;
  t.invT = 90;
  AudioFX.hurt();
  return true;
}
