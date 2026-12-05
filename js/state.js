(function (global) {
  "use strict";

  const G = (global.IsotopeGame = global.IsotopeGame || {});

  G.state = {
    mode: "title",
    levelIndex: 0,
    timeElapsed: 0,
    timer: 52,
    timerFlash: 0,
    lastTimerBonus: 0,
    warmupRemaining: 0,
    warmupNotified: false,
    transitionLock: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    cleanPasses: 0,
    shotsFired: 0,
    strobeEnergy: 100,
    strobeActiveTimer: 0,
    screenShake: 0,
    chamberFlash: 0,
    best: { bestScore: 0, bestRank: "-" },
    rig: {
      railAngle: Math.PI / 2,
      aimAngle: -Math.PI / 2,
      x: G.ARENA.CX,
      y: G.ARENA.CY + G.ARENA.RIG_RAIL_RADIUS,
      flashCooldown: 0,
      keyboardAimOffset: 0,
      manualOrbitTimer: 0,
    },
    gears: [],
    trails: [],
    discs: [],
    particles: [],
    waves: [],
    floatingTexts: [],
    input: {
      mouseX: G.ARENA.CX,
      mouseY: G.ARENA.CY,
      lastInputMode: "mouse",
      keys: Object.create(null),
    },
    uiButtons: [],
    hoveredButtonId: null,
  };

  G.updateRigPosition = function () {
    const s = G.state;
    s.rig.x = G.ARENA.CX + Math.cos(s.rig.railAngle) * G.ARENA.RIG_RAIL_RADIUS;
    s.rig.y = G.ARENA.CY + Math.sin(s.rig.railAngle) * G.ARENA.RIG_RAIL_RADIUS;
  };

  G.setMode = function (newMode) {
    G.state.mode = newMode;
    if (newMode === "level_clear" || newMode === "victory" || newMode === "game_over") {
      G.state.transitionLock = 0.45;
    } else {
      G.state.transitionLock = 0;
    }
  };

  G.loadLevel = function (index, keepScore) {
    const cfg = G.LEVELS[index];
    const s = G.state;
    s.levelIndex = index;
    G.setMode("playing");
    s.timer = cfg.duration;
    s.timerFlash = 0;
    s.lastTimerBonus = 0;
    s.warmupRemaining = cfg.trailWarmup;
    s.warmupNotified = cfg.trailWarmup <= 0;

    if (!keepScore) {
      s.score = 0;
      s.maxCombo = 0;
      s.cleanPasses = 0;
      s.shotsFired = 0;
    }

    s.combo = 0;
    s.strobeEnergy = 100;
    s.strobeActiveTimer = 0;
    s.screenShake = 0;
    s.chamberFlash = 0;
    s.rig.railAngle = Math.PI / 2;
    s.rig.aimAngle = -Math.PI / 2;
    s.rig.flashCooldown = 0;
    s.rig.keyboardAimOffset = 0;
    s.rig.manualOrbitTimer = 0;
    G.updateRigPosition();

    s.gears = cfg.gears.map((g, idx) => ({
      id: idx + 1,
      ringRadius: g.ringRadius,
      orbitAngle: g.orbitAngle,
      x: G.ARENA.CX + Math.cos(g.orbitAngle) * g.ringRadius,
      y: G.ARENA.CY + Math.sin(g.orbitAngle) * g.ringRadius,
      radius: g.radius,
      teeth: g.teeth,
      gapArc: g.gapArc,
      spinSpeed: g.spinSpeed,
      angle: g.initialAngle,
      gateAngle: g.orbitAngle,
      frozen: false,
      jitterTimer: 0,
    }));

    s.trails = cfg.trails.map((t) => ({
      trackRadius: t.trackRadius,
      angle: t.angle,
      orbitSpeed: t.orbitSpeed,
      baseArc: t.baseArc,
      minScale: t.minScale,
      halfLifePeriod: t.halfLifePeriod,
      phase: t.phase,
      thickness: t.thickness,
      currentArc: t.baseArc,
      decayIntensity: 1,
    }));

    s.discs = [];
    s.particles = [];
    s.waves = [];
    s.floatingTexts = [];
    G.sound.lastTickSec = -1;
  };

  G.initTitlePreview = function () {
    G.loadLevel(0, false);
    G.setMode("title");
  };
})(window);
