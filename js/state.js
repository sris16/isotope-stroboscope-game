(function (global) {
  "use strict";

  const G = (global.IsotopeGame = global.IsotopeGame || {});

  function loadBestStats() {
    try {
      const raw = localStorage.getItem(G.STORAGE_KEY);
      if (!raw) return { bestScore: 0, bestRank: "-" };
      const parsed = JSON.parse(raw);
      return {
        bestScore: Number(parsed.bestScore) || 0,
        bestRank: typeof parsed.bestRank === "string" ? parsed.bestRank : "-",
      };
    } catch (_e) {
      return { bestScore: 0, bestRank: "-" };
    }
  }

  function saveBestStats(score, rank) {
    const rankOrder = { "-": 0, C: 1, B: 2, A: 3, S: 4 };
    const current = G.state.best;
    let updated = false;
    if (score > current.bestScore) {
      current.bestScore = score;
      updated = true;
    }
    if ((rankOrder[rank] || 0) > (rankOrder[current.bestRank] || 0)) {
      current.bestRank = rank;
      updated = true;
    }
    if (updated) {
      try {
        localStorage.setItem(G.STORAGE_KEY, JSON.stringify(current));
      } catch (_e) {
        // Ignore storage errors in restricted environments
      }
    }
  }

  G.state = {
    mode: "title", // title | playing | paused | level_clear | victory | game_over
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
    best: loadBestStats(),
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

  G.computeRank = function (score) {
    if (score >= 6500) return "S";
    if (score >= 4200) return "A";
    if (score >= 2500) return "B";
    return "C";
  };

  G.recordVictoryStats = saveBestStats;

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

  G.togglePause = function () {
    if (G.state.mode === "playing") {
      G.state.mode = "paused";
      G.sound.playPause(true);
    } else if (G.state.mode === "paused") {
      G.state.mode = "playing";
      G.sound.playPause(false);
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
