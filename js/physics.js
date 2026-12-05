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

  G.fireShutterDisc = function () {
    const s = G.state;
    if (s.mode !== "playing" || s.rig.flashCooldown > 0) return;
    const cfg = G.LEVELS[s.levelIndex];
    const angle = s.rig.aimAngle;
    const muzzleX = s.rig.x + Math.cos(angle) * 24;
    const muzzleY = s.rig.y + Math.sin(angle) * 24;
    const speed = cfg.discSpeed * (1 + Math.min(s.combo, 6) * 0.03);

    s.discs.push({
      x: muzzleX,
      y: muzzleY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 8,
      spin: 0,
      history: [],
    });
    s.shotsFired += 1;
    s.rig.flashCooldown = 0.21;
    s.chamberFlash = 0.14;
    G.spawnWave(muzzleX, muzzleY, 34, "rgba(126, 249, 255, 0.85)", 2.2);
    G.sound.playFlash();
  };

  G.triggerHalfLifeStrobe = function () {
    const s = G.state;
    if (s.mode !== "playing" || s.strobeEnergy < 40 || s.strobeActiveTimer > 0.2) return;
    s.strobeEnergy = Math.max(0, s.strobeEnergy - 40);
    s.strobeActiveTimer = 2.8;
    s.chamberFlash = 0.32;
    G.spawnWave(s.rig.x, s.rig.y, 460, "rgba(86, 232, 255, 0.9)", 4);
    G.spawnWave(G.ARENA.CX, G.ARENA.CY, 280, "rgba(46, 255, 155, 0.55)", 2.5);
    G.addFloatingText(s.rig.x, s.rig.y - 24, "HALF-LIFE STROBE!", "#7ef9ff", 1.08);
    G.sound.playStrobePulse();
  };
})(window);
