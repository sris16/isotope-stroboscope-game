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
        x, y,
        vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
        life: 0.28 + Math.random() * 0.35, maxLife: 0.63,
        size: 1.8 + Math.random() * 2.8, color,
      });
    }
  };

  G.spawnWave = function (x, y, maxRadius, color, lineWidth) {
    G.state.waves.push({
      x, y, radius: 8, maxRadius, color,
      lineWidth: lineWidth || 3, life: 0.42, maxLife: 0.42,
    });
  };

  G.addFloatingText = function (x, y, text, color, scale) {
    G.state.floatingTexts.push({
      x, y, vy: -38, text, color,
      scale: scale || 1, life: 1.05, maxLife: 1.05,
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
      x: muzzleX, y: muzzleY,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      radius: 8, spin: 0, history: [],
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

  G.updatePlaying = function (dt) {
    const s = G.state;
    s.timer -= dt;
    if (s.timer <= 0) {
      s.timer = 0;
      G.setMode("game_over");
      G.sound.playGameOver();
      return;
    }
    G.sound.playTimerTick(s.timer);

    if (s.timerFlash > 0) s.timerFlash = Math.max(0, s.timerFlash - dt);
    if (s.chamberFlash > 0) s.chamberFlash = Math.max(0, s.chamberFlash - dt);
    if (s.screenShake > 0) s.screenShake = Math.max(0, s.screenShake - dt * 24);
    if (s.rig.flashCooldown > 0) s.rig.flashCooldown = Math.max(0, s.rig.flashCooldown - dt);
    if (s.rig.manualOrbitTimer > 0) s.rig.manualOrbitTimer = Math.max(0, s.rig.manualOrbitTimer - dt);

    if (s.strobeActiveTimer > 0) {
      s.strobeActiveTimer = Math.max(0, s.strobeActiveTimer - dt);
    } else {
      s.strobeEnergy = Math.min(100, s.strobeEnergy + 9.5 * dt);
    }

    const keys = s.input.keys;
    const orbitLeft = keys["KeyA"] || keys["ArrowLeft"];
    const orbitRight = keys["KeyD"] || keys["ArrowRight"];
    const tiltUp = keys["KeyW"] || keys["ArrowUp"];
    const tiltDown = keys["KeyS"] || keys["ArrowDown"];

    if (orbitLeft) { s.rig.railAngle -= 2.45 * dt; s.rig.manualOrbitTimer = 0.5; }
    if (orbitRight) { s.rig.railAngle += 2.45 * dt; s.rig.manualOrbitTimer = 0.5; }

    if (s.input.lastInputMode === "mouse" && s.rig.manualOrbitTimer <= 0) {
      const targetRailAngle = Math.atan2(s.input.mouseY - G.ARENA.CY, s.input.mouseX - G.ARENA.CX);
      s.rig.railAngle += G.angleDiff(targetRailAngle, s.rig.railAngle) * Math.min(1, dt * 8.5);
    }
    G.updateRigPosition();

    if (s.input.lastInputMode === "mouse") {
      const dx = s.input.mouseX - s.rig.x;
      const dy = s.input.mouseY - s.rig.y;
      s.rig.aimAngle = Math.hypot(dx, dy) > 14 ? Math.atan2(dy, dx) : s.rig.railAngle + Math.PI;
    } else {
      if (tiltUp) s.rig.keyboardAimOffset = Math.max(-0.55, s.rig.keyboardAimOffset - 1.4 * dt);
      if (tiltDown) s.rig.keyboardAimOffset = Math.min(0.55, s.rig.keyboardAimOffset + 1.4 * dt);
      if (!tiltUp && !tiltDown && (orbitLeft || orbitRight)) {
        s.rig.keyboardAimOffset *= Math.max(0, 1 - dt * 3);
      }
      s.rig.aimAngle = s.rig.railAngle + Math.PI + s.rig.keyboardAimOffset;
    }

    const gearTimeScale = s.strobeActiveTimer > 0 ? 0.48 : 1.0;
    for (const gear of s.gears) {
      if (gear.jitterTimer > 0) gear.jitterTimer = Math.max(0, gear.jitterTimer - dt);
      if (!gear.frozen) gear.angle = G.normalizeAngle(gear.angle + gear.spinSpeed * gearTimeScale * dt);
    }
  };

  G.updateVisualFX = function (dt) {
    const s = G.state;
    if (s.transitionLock > 0) s.transitionLock = Math.max(0, s.transitionLock - dt);
    if (s.mode === "paused") return;
    s.timeElapsed += dt;

    if (s.mode === "title") {
      for (const gear of s.gears) gear.angle = G.normalizeAngle(gear.angle + gear.spinSpeed * 0.55 * dt);
      for (const trail of s.trails) trail.angle = G.normalizeAngle(trail.angle + trail.orbitSpeed * 0.65 * dt);
      s.rig.railAngle = G.normalizeAngle(s.rig.railAngle + 0.3 * dt);
      G.updateRigPosition();
      s.rig.aimAngle = s.rig.railAngle + Math.PI;
    }

    for (let i = s.particles.length - 1; i >= 0; i--) {
      const p = s.particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3;
      p.life -= dt;
      if (p.life <= 0) s.particles.splice(i, 1);
    }
    for (let i = s.waves.length - 1; i >= 0; i--) {
      const w = s.waves[i];
      w.life -= dt;
      const t = 1 - w.life / w.maxLife;
      w.radius = 8 + (w.maxRadius - 8) * (1 - Math.pow(1 - t, 2));
      if (w.life <= 0) s.waves.splice(i, 1);
    }
    for (let i = s.floatingTexts.length - 1; i >= 0; i--) {
      const ft = s.floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.life -= dt;
      if (ft.life <= 0) s.floatingTexts.splice(i, 1);
    }
  };
})(window);
