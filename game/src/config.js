// Turkey Run: Escape the Table — tuning and stage definitions.
// One job: every number the game balances on lives here, so tuning never
// hides inside the physics or the renderer.

const CFG = {
  // Canvas and ground.
  WIDTH: 960,
  HEIGHT: 540,
  GROUND_Y: 462,
  // The run ends here: 2400 metres from the farmhouse door to the woods.
  ESCAPE_DISTANCE: 2400,
  // Turkey physics.
  GRAVITY: 0.62,
  JUMP_VELOCITY: -14.2,
  DOUBLE_JUMP_VELOCITY: -12.0,
  RUN_SPEED: 5.4,
  SLIDE_TIME: 26,
  DASH_SPEED: 11.5,
  DASH_TIME: 16,
  DASH_COOLDOWN: 150,
  // Farmer chase.
  FARMER_CATCH_GAP: 46,
  FARMER_START_GAP: 260,
  // Lives and scoring.
  START_LIVES: 3,
  CORN_SCORE: 25,
  FEATHER_SCORE: 100,
  DISTANCE_SCORE_PER_METRE: 2,
  HIDE_SCORE_BONUS: 15,
  // Stages: the run crosses the farmyard, the barn and the kitchen.
  STAGES: [
    {
      name: 'Farmyard',
      from: 0,
      to: 800,
      sky: ['#ffd9a0', '#ff9e5e'],
      ground: '#8a5a2b',
      grass: '#7fae4c',
      accent: '#e2703a',
      obstacles: ['fence', 'crate', 'haybale'],
      gapMin: 230,
      gapMax: 420,
      farmerSpeed: 5.5,
    },
    {
      name: 'Barn',
      from: 800,
      to: 1600,
      sky: ['#e8b06a', '#a05a2c'],
      ground: '#6e4520',
      grass: '#8a7a3a',
      accent: '#c94f2e',
      obstacles: ['crate', 'pitchfork', 'barrel'],
      gapMin: 210,
      gapMax: 380,
      farmerSpeed: 5.7,
    },
    {
      name: 'Kitchen',
      from: 1600,
      to: 2400,
      sky: ['#f7c873', '#c96a2e'],
      ground: '#5d3a1e',
      grass: '#b98a4a',
      accent: '#d43d1e',
      obstacles: ['oven', 'knife', 'pot'],
      gapMin: 190,
      gapMax: 340,
      farmerSpeed: 5.9,
    },
  ],
  // Obstacle shapes: width, height and how the turkey beats them.
  OBSTACLES: {
    fence: { w: 26, h: 74, beat: 'jump', damage: 1 },
    crate: { w: 52, h: 52, beat: 'jump', damage: 1 },
    haybale: { w: 64, h: 58, beat: 'jump-or-hide', damage: 0, hide: true },
    pitchfork: { w: 30, h: 60, beat: 'jump', damage: 1 },
    barrel: { w: 48, h: 62, beat: 'jump-or-slide', damage: 1 },
    oven: { w: 96, h: 78, beat: 'jump', damage: 1, hot: true },
    knife: { w: 20, h: 92, beat: 'dash-or-wait', damage: 1, swings: true },
    pot: { w: 66, h: 46, beat: 'slide-or-jump', damage: 1 },
  },
  // Pickups.
  PICKUPS: {
    corn: { score: 25, r: 13 },
    feather: { score: 100, r: 12 },
    pie: { score: 50, r: 14, shield: true },
  },
};
