(function (global) {
  "use strict";

  const G = (global.IsotopeGame = global.IsotopeGame || {});

  G.isGearAligned = function (gear) {
    return Math.abs(G.angleDiff(gear.angle, gear.gateAngle)) <= gear.gapArc * 0.52 + 0.08;
  };

  G.spawnParticles = function (x, y, color, count, speedMax) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * speedMax;
      G.state.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.28 + Math.random() * 0.35,
        maxLife: 0.63,
        size: 1.8 + Math.random() * 2.8,
        color,
      });
    }
  };

  G.spawnWave = function (x, y, maxRadius, color, lineWidth) {
    G.state.waves.push({
      x,
      y,
      radius: 8,
      maxRadius,
      color,
      lineWidth: lineWidth || 3,
      life: 0.42,
      maxLife: 0.42,
    });
  };

  G.addFloatingText = function (x, y, text, color, scale) {
    G.state.floatingTexts.push({
      x,
      y,
      vy: -38,
      text,
      color,
      scale: scale || 1,
      life: 1.05,
      maxLife: 1.05,
    });
  };
})(window);
