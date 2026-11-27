// Turkey Run — the farmer: he chases when he can see the turkey, searches
// the haybales when it vanishes, and strolls when it is far ahead. He
// never teleports: his gap closes at his own speed, so a narrow escape
// is always the turkey's own doing.

function createFarmer() {
  return {
    // Gap in pixels behind the turkey.
    gap: CFG.FARMER_START_GAP,
    state: 'chase',
    searchT: 0,
    stride: 0,
    spotted: false,
    spottedT: 0,
  };
}

function farmerSpeedFor(stage) {
  return stage.farmerSpeed;
}

function updateFarmer(f, dt, turkey, stage, world) {
  f.stride += dt;
  if (f.spottedT > 0) f.spottedT -= dt;

  const speed = farmerSpeedFor(stage);
  if (turkey.hidden) {
    // The turkey vanished: the farmer slows to a search, poking at
    // haybales, and the gap stops closing.
    if (f.state !== 'search') {
      f.state = 'search';
      f.searchT = 150;
    }
    f.searchT -= dt;
    f.gap += speed * 0.25;
    if (f.searchT <= 0) {
      f.state = 'chase';
      f.gap += speed * 0.6;
    }
    return f;
  }

  if (f.state === 'search') f.state = 'chase';

  // Chase: the gap grows while the turkey outruns the farmer and
  // shrinks while the farmer gains — the turkey's base run is a touch
  // slower than the farmer, so distance is earned by dashing and hiding.
  const turkeySpeed = CFG.RUN_SPEED + (turkey.dashT > 0 ? CFG.DASH_SPEED - CFG.RUN_SPEED : 0);
  f.gap += (turkeySpeed - speed) * (dt / 1.0);

  // Spotted: the farmer just closed inside shouting range.
  if (f.gap < 130 && !f.spotted) {
    f.spotted = true;
    f.spottedT = 70;
    AudioFX.spotted();
  } else if (f.gap >= 160) {
    f.spotted = false;
  }

  // The gap never goes negative here: the catch is resolved by the
  // collision check in main.js, which costs a life and shoves the
  // farmer back.
  if (f.gap < 0) f.gap = 0;
  return f;
}

// After a catch, the farmer is shoved back so the turkey gets a chance
// to run again instead of being caught twice in a row.
function farmerShoveBack(f, amount) {
  f.gap += amount;
  f.state = 'chase';
  f.spotted = false;
}
