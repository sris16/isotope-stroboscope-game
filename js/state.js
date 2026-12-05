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
})(window);
