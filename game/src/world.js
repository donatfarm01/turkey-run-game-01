// Turkey Run — the scrolling world: obstacles and pickups are spawned by
// distance, per stage, from a seeded generator, and scrolled past the
// turkey as it runs.

function stageAt(distance) {
  for (const s of CFG.STAGES) {
    if (distance >= s.from && distance < s.to) return s;
  }
  return CFG.STAGES[CFG.STAGES.length - 1];
}

function createWorld(seed) {
  return {
    rng: makeRng(seed),
    distance: 0,
    scroll: 0,
    obstacles: [],
    pickups: [],
    nextSpawnAt: 420,
    hiddenBale: null,
    cornStreak: 0,
  };
}

// Spawn one obstacle (and sometimes a pickup with it) at the given
// distance ahead of the turkey.
function spawnObstacle(world, atDistance) {
  const stage = stageAt(atDistance);
  const kind = world.rng.pick(stage.obstacles);
  const def = CFG.OBSTACLES[kind];
  const x = CFG.WIDTH + 80;
  const y = CFG.GROUND_Y - def.h;
  const ob = {
    kind,
    x,
    y,
    w: def.w,
    h: def.h,
    distance: atDistance,
    phase: world.rng.range(0, Math.PI * 2),
    swingT: 0,
    passed: false,
  };
  world.obstacles.push(ob);

  // A pickup rides with the obstacle often enough to reward the jump:
  // low corn sits on the running line, high corn hangs in the jump arc,
  // a feather floats where only a well-timed leap reaches it.
  const roll = world.rng.next();
  if (roll < 0.30) {
    world.pickups.push({
      kind: 'corn',
      x: x + def.w / 2,
      y: CFG.GROUND_Y - 55,
      r: CFG.PICKUPS.corn.r,
      taken: false,
    });
  } else if (roll < 0.45) {
    world.pickups.push({
      kind: 'corn',
      x: x + def.w / 2,
      y: CFG.GROUND_Y - 150,
      r: CFG.PICKUPS.corn.r,
      taken: false,
    });
  } else if (roll < 0.52) {
    world.pickups.push({
      kind: 'feather',
      x: x + def.w / 2,
      y: CFG.GROUND_Y - 190,
      r: CFG.PICKUPS.feather.r,
      taken: false,
    });
  } else if (roll < 0.58) {
    world.pickups.push({
      kind: 'pie',
      x: x + def.w / 2,
      y: CFG.GROUND_Y - 90,
      r: CFG.PICKUPS.pie.r,
      taken: false,
    });
  }
  return ob;
}

function updateWorld(world, dt, speed) {
  const step = speed * (dt / 1.0);
  world.distance += (step * 100) / 260;
  world.scroll += step;

  // Spawn ahead of the right edge, spaced by the stage's gap range.
  const stage = stageAt(world.distance);
  if (world.scroll >= world.nextSpawnAt) {
    spawnObstacle(world, world.distance + 400);
    world.nextSpawnAt = world.scroll + world.rng.range(stage.gapMin, stage.gapMax);
  }

  // Scroll everything left and drop what left the screen.
  for (const ob of world.obstacles) {
    ob.x -= step;
    if (ob.kind === 'knife') ob.swingT += dt;
  }
  for (const p of world.pickups) p.x -= step;
  world.obstacles = world.obstacles.filter((o) => o.x + o.w > -80);
  world.pickups = world.pickups.filter((p) => p.x + p.r > -40 && !p.taken);
  return world;
}

// The haybale nearest the turkey's feet, if it is close enough to hide in.
function nearHaybale(world, turkeyX) {
  for (const ob of world.obstacles) {
    if (ob.kind !== 'haybale') continue;
    if (Math.abs(ob.x + ob.w / 2 - (turkeyX + 26)) < 70) return ob;
  }
  return null;
}

function hideTurkeyIn(world, bale) {
  world.hiddenBale = bale;
}

// Axis-aligned overlap, with a small forgiveness margin on both sides.
function boxesOverlap(a, b, margin) {
  const m = margin || 6;
  return (
    a.x + m < b.x + b.w - m &&
    a.x + a.w - m > b.x + m &&
    a.y + m < b.y + b.h - m &&
    a.y + a.h - m > b.y + m
  );
}

// A swinging knife's blade dips low on part of its swing: its danger box
// grows and shrinks with the swing.
function knifeBox(ob) {
  const swing = Math.sin(ob.swingT / 26);
  const drop = swing > 0 ? swing * 46 : 0;
  return { x: ob.x + 2, y: ob.y + drop, w: ob.w - 4, h: ob.h - drop };
}

function obstacleBox(ob) {
  if (ob.kind === 'knife') return knifeBox(ob);
  if (ob.kind === 'oven') return { x: ob.x + 6, y: ob.y + 10, w: ob.w - 12, h: ob.h - 10 };
  if (ob.kind === 'pot') return { x: ob.x + 4, y: ob.y + 8, w: ob.w - 8, h: ob.h - 8 };
  return { x: ob.x, y: ob.y, w: ob.w, h: ob.h };
}
