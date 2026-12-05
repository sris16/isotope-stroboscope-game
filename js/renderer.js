(function (global) {
  "use strict";

  const G = (global.IsotopeGame = global.IsotopeGame || {});

  let canvas = null;
  let ctx = null;

  G.initRenderer = function (canvasEl) {
    canvas = canvasEl;
    ctx = canvasEl.getContext("2d");
  };

  function drawRoundedBox(x, y, w, h, r, fill, stroke, lineWidth) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth || 1.5;
      ctx.stroke();
    }
  }

  function addButton(id, x, y, w, h, label, variant, onClick) {
    const s = G.state;
    const hovered = s.hoveredButtonId === id;
    let fill = "rgba(18, 42, 68, 0.9)";
    let stroke = "#48dbfb";
    let textColor = "#e6faff";

    if (variant === "primary") {
      fill = hovered ? "#22b8cf" : "#1294ad";
      stroke = "#7ef9ff";
      textColor = "#ffffff";
    } else if (variant === "emerald") {
      fill = hovered ? "#1eb877" : "#148f5c";
      stroke = "#5effb8";
      textColor = "#ffffff";
    } else if (variant === "secondary") {
      fill = hovered ? "rgba(35, 68, 102, 0.95)" : "rgba(16, 33, 54, 0.9)";
      stroke = hovered ? "#7ef9ff" : "rgba(126, 249, 255, 0.45)";
    }

    drawRoundedBox(x, y, w, h, 8, fill, stroke, hovered ? 2.2 : 1.5);
    ctx.fillStyle = textColor;
    ctx.font = "700 14px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x + w / 2, y + h / 2 + 0.5);
    s.uiButtons.push({ id, x, y, w, h, onClick });
  }

  function drawChamberBackground(strobeFactor) {
    const { WIDTH, HEIGHT, CX, CY, CORE_RADIUS, INNER_RING_RADIUS, INNER_TRAIL_RADIUS, MIDDLE_RING_RADIUS, OUTER_TRAIL_RADIUS, RIG_RAIL_RADIUS } = G.ARENA;
    const s = G.state;

    const bg = ctx.createRadialGradient(CX, CY, 20, CX, CY, 420);
    bg.addColorStop(0, strobeFactor > 0 ? "#0e2b3e" : "#0b1a2e");
    bg.addColorStop(0.65, "#060e1a");
    bg.addColorStop(1, "#040810");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.save();
    ctx.translate(CX, CY);
    ctx.strokeStyle = "rgba(72, 219, 251, 0.055)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * CORE_RADIUS, Math.sin(a) * CORE_RADIUS);
      ctx.lineTo(Math.cos(a) * (RIG_RAIL_RADIUS + 18), Math.sin(a) * (RIG_RAIL_RADIUS + 18));
      ctx.stroke();
    }

    [INNER_RING_RADIUS, MIDDLE_RING_RADIUS].forEach((r) => {
      ctx.strokeStyle = "rgba(72, 219, 251, 0.18)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    ctx.setLineDash([6, 8]);
    ctx.strokeStyle = "rgba(255, 118, 178, 0.14)";
    ctx.lineWidth = 1.5;
    [INNER_TRAIL_RADIUS, OUTER_TRAIL_RADIUS].forEach((r) => {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    ctx.strokeStyle = "rgba(126, 249, 255, 0.34)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, RIG_RAIL_RADIUS, 0, Math.PI * 2);
    ctx.stroke();

    const pulse = 1 + Math.sin(s.timeElapsed * 4.2) * 0.08;
    const coreGlow = ctx.createRadialGradient(0, 0, 4, 0, 0, CORE_RADIUS * 1.4 * pulse);
    coreGlow.addColorStop(0, "rgba(190, 255, 255, 0.95)");
    coreGlow.addColorStop(0.45, "rgba(0, 210, 255, 0.45)");
    coreGlow.addColorStop(1, "rgba(0, 210, 255, 0)");
    ctx.fillStyle = coreGlow;
    ctx.beginPath();
    ctx.arc(0, 0, CORE_RADIUS * 1.4 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0b2239";
    ctx.strokeStyle = "#56e8ff";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, CORE_RADIUS * 0.68, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.rotate(s.timeElapsed * 1.1);
    ctx.strokeStyle = "#9cf8ff";
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.rotate((Math.PI * 2) / 3);
      ctx.beginPath();
      ctx.arc(0, 0, CORE_RADIUS * 0.42, -0.45, 0.45);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawGearUnit(gear, isAligned, strobeFactor) {
    const s = G.state;
    const r = gear.radius;
    const halfGap = gear.gapArc / 2;

    ctx.save();
    if (gear.frozen) {
      ctx.strokeStyle = "rgba(46, 255, 155, 0.28)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(G.ARENA.CX, G.ARENA.CY);
      ctx.lineTo(gear.x, gear.y);
      ctx.stroke();
    }

    ctx.translate(gear.x, gear.y);
    if (gear.frozen || isAligned) {
      const haloR = r + 15 + Math.sin(s.timeElapsed * 10) * 1.5;
      const halo = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, haloR);
      halo.addColorStop(0, gear.frozen ? "rgba(46, 255, 155, 0.28)" : "rgba(46, 255, 155, 0.36)");
      halo.addColorStop(1, "rgba(46, 255, 155, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, haloR, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.rotate(gear.angle);
    if (gear.jitterTimer > 0) {
      ctx.translate((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4);
    }

    if (strobeFactor > 0 && !gear.frozen) {
      ctx.save();
      ctx.rotate(-gear.spinSpeed * 0.08);
      ctx.globalAlpha = 0.28 * strobeFactor;
      ctx.strokeStyle = "#7ef9ff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r - 2, halfGap, Math.PI * 2 - halfGap);
      ctx.stroke();
      ctx.restore();
    }

    const toothOuter = r + 4.5;
    const toothInner = r - 1.5;
    const toothStep = (Math.PI * 2) / gear.teeth;

    ctx.fillStyle = gear.frozen ? "#195c50" : isAligned ? "#244d5c" : "#22344d";
    ctx.strokeStyle = gear.frozen ? "#2eff9b" : isAligned ? "#6bffb8" : "#67a4d4";
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(0, 0, toothInner, halfGap, Math.PI * 2 - halfGap);
    ctx.arc(0, 0, r * 0.54, Math.PI * 2 - halfGap, halfGap, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    for (let i = 0; i < gear.teeth; i++) {
      const a = i * toothStep;
      if (Math.abs(G.angleDiff(a, 0)) < halfGap + 0.14) continue;
      const tHalf = toothStep * 0.24;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a - tHalf) * (toothInner - 1), Math.sin(a - tHalf) * (toothInner - 1));
      ctx.lineTo(Math.cos(a - tHalf * 0.65) * toothOuter, Math.sin(a - tHalf * 0.65) * toothOuter);
      ctx.lineTo(Math.cos(a + tHalf * 0.65) * toothOuter, Math.sin(a + tHalf * 0.65) * toothOuter);
      ctx.lineTo(Math.cos(a + tHalf) * (toothInner - 1), Math.sin(a + tHalf) * (toothInner - 1));
      ctx.closePath();
      ctx.fillStyle = gear.frozen ? "#24806d" : "#2d4869";
      ctx.fill();
      ctx.strokeStyle = gear.frozen ? "#2eff9b" : "#77bce8";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    ctx.fillStyle = gear.frozen
      ? "rgba(46, 255, 155, 0.42)"
      : isAligned
      ? "rgba(46, 255, 155, 0.52)"
      : "rgba(46, 255, 155, 0.24)";
    ctx.beginPath();
    ctx.arc(0, 0, r + 2, -halfGap, halfGap);
    ctx.arc(0, 0, r * 0.54, halfGap, -halfGap, true);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#2eff9b";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, r + 1.5, -halfGap, halfGap);
    ctx.stroke();
    [-halfGap, halfGap].forEach((edge) => {
      ctx.beginPath();
      ctx.moveTo(Math.cos(edge) * (r * 0.52), Math.sin(edge) * (r * 0.52));
      ctx.lineTo(Math.cos(edge) * (r + 5), Math.sin(edge) * (r + 5));
      ctx.stroke();
    });
    ctx.restore();

    ctx.save();
    ctx.rotate(gear.gateAngle);
    const gateColor = gear.frozen ? "#2eff9b" : isAligned ? "#4dffaa" : "#ffcf56";
    ctx.strokeStyle = gateColor;
    ctx.lineWidth = isAligned || gear.frozen ? 3 : 2.2;
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.arc(0, 0, r + 9, side * 0.26 - 0.16 * side, side * 0.26 + 0.12 * side, side < 0);
      ctx.stroke();
    });
    ctx.fillStyle = gateColor;
    ctx.beginPath();
    ctx.moveTo(r + 14, -4.5);
    ctx.lineTo(r + 7, 0);
    ctx.lineTo(r + 14, 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = gear.frozen ? "#124236" : isAligned ? "#13473a" : "#0b1624";
    ctx.strokeStyle = gear.frozen ? "#2eff9b" : isAligned ? "#4dffaa" : "#48dbfb";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = gear.frozen ? "#2eff9b" : isAligned ? "#4dffaa" : "#ffcf56";
    ctx.beginPath();
    ctx.arc(0, 0, gear.frozen ? 5.5 : isAligned ? 5 : 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawParticleTrail(trail) {
    const s = G.state;
    const r = trail.trackRadius;
    const halfArc = trail.currentArc / 2;
    const startA = trail.angle - halfArc;
    const endA = trail.angle + halfArc;
    const ccw = trail.orbitSpeed < 0;

    ctx.save();
    ctx.translate(G.ARENA.CX, G.ARENA.CY);

    if (s.warmupRemaining > 0) {
      ctx.setLineDash([4, 6]);
      ctx.strokeStyle = "rgba(255, 110, 175, 0.38)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, r, startA, endA);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      return;
    }

    ctx.strokeStyle = `rgba(255, 71, 148, ${0.22 + 0.14 * trail.decayIntensity})`;
    ctx.lineWidth = trail.thickness * 1.85;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(0, 0, r, startA, endA);
    ctx.stroke();

    const segments = 10;
    for (let i = 0; i < segments; i++) {
      const t0 = i / segments;
      const t1 = (i + 1) / segments;
      const a0 = ccw ? endA - (endA - startA) * t0 : startA + (endA - startA) * t0;
      const a1 = ccw ? endA - (endA - startA) * t1 : startA + (endA - startA) * t1;
      const alpha = 0.25 + 0.75 * Math.pow(t1, 1.3);
      ctx.strokeStyle = t1 > 0.72 ? `rgba(255, 200, 90, ${alpha})` : `rgba(255, 68, 145, ${alpha})`;
      ctx.lineWidth = Math.max(3, trail.thickness * (0.4 + 0.65 * t1));
      ctx.beginPath();
      ctx.arc(0, 0, r, ccw ? a1 : a0, ccw ? a0 : a1);
      ctx.stroke();
    }

    const headA = ccw ? startA : endA;
    ctx.fillStyle = "#ffe58f";
    ctx.beginPath();
    ctx.arc(
      Math.cos(headA) * r,
      Math.sin(headA) * r,
      5.2 + Math.sin(s.timeElapsed * 16 + trail.phase) * 1.1,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.restore();
  }

  function drawStroboscopeRig() {
    const s = G.state;
    const rig = s.rig;
    const hit = G.raycastAimPreview();
    const muzzleX = rig.x + Math.cos(rig.aimAngle) * 24;
    const muzzleY = rig.y + Math.sin(rig.aimAngle) * 24;

    ctx.save();
    const laserGrad = ctx.createLinearGradient(muzzleX, muzzleY, hit.x, hit.y);
    const beamColor =
      hit.type === "trail"
        ? "255, 95, 160"
        : hit.type === "gear" && hit.aligned
        ? "46, 255, 155"
        : "110, 248, 255";
    laserGrad.addColorStop(0, `rgba(${beamColor}, 0.62)`);
    laserGrad.addColorStop(0.7, `rgba(${beamColor}, 0.22)`);
    laserGrad.addColorStop(1, `rgba(${beamColor}, 0.05)`);

    ctx.setLineDash([7, 7]);
    ctx.strokeStyle = laserGrad;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(muzzleX, muzzleY);
    ctx.lineTo(hit.x, hit.y);
    ctx.stroke();
    ctx.setLineDash([]);

    if (hit.type === "gear" || hit.type === "trail") {
      ctx.strokeStyle =
        hit.type === "trail" ? "#ff5fa0" : hit.aligned ? "#2eff9b" : "#ffcf56";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hit.x, hit.y, 5.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.translate(rig.x, rig.y);
    ctx.rotate(rig.aimAngle);
    if (s.strobeActiveTimer > 0) {
      ctx.strokeStyle = "rgba(126, 249, 255, 0.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.drawImage(G.sprites.rig, -32, -32);
    if (rig.flashCooldown > 0.1) {
      ctx.fillStyle = "rgba(210, 255, 255, 0.75)";
      ctx.beginPath();
      ctx.arc(24, 0, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const railAngle = Math.atan2(rig.y - G.ARENA.CY, rig.x - G.ARENA.CX);
    ctx.save();
    ctx.translate(G.ARENA.CX, G.ARENA.CY);
    ctx.strokeStyle = s.strobeEnergy >= 40 ? "rgba(72, 219, 251, 0.75)" : "rgba(255, 190, 90, 0.55)";
    ctx.lineWidth = 3;
    const arcHalf = 0.08 * (s.strobeEnergy / 100);
    if (arcHalf > 0.005) {
      ctx.beginPath();
      ctx.arc(0, 0, G.ARENA.RIG_RAIL_RADIUS + 14, railAngle - arcHalf, railAngle + arcHalf);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHUD() {
    const s = G.state;
    const cfg = G.LEVELS[s.levelIndex];

    ctx.fillStyle = "rgba(7, 15, 28, 0.9)";
    ctx.fillRect(0, 0, G.ARENA.WIDTH, G.ARENA.HUD_TOP);
    ctx.strokeStyle = "rgba(72, 219, 251, 0.25)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, G.ARENA.HUD_TOP);
    ctx.lineTo(G.ARENA.WIDTH, G.ARENA.HUD_TOP);
    ctx.stroke();

    drawRoundedBox(14, 11, 70, 22, 5, "rgba(72, 219, 251, 0.16)", "rgba(72, 219, 251, 0.55)", 1);
    ctx.fillStyle = "#7ef9ff";
    ctx.font = "700 12px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(cfg.code, 49, 22);

    ctx.fillStyle = "#e2f1ff";
    ctx.font = "700 14px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(cfg.title, 94, 22);

    const lockedCount = s.gears.filter((g) => g.frozen).length;
    ctx.fillStyle = "#95b8d4";
    ctx.font = "600 11px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(`UNITS ${lockedCount}/${s.gears.length}`, 16, 48);

    for (let i = 0; i < s.gears.length; i++) {
      const locked = i < lockedCount;
      ctx.fillStyle = locked ? "#2eff9b" : "rgba(72, 219, 251, 0.18)";
      ctx.strokeStyle = locked ? "#9dffcf" : "rgba(72, 219, 251, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(98 + i * 18, 43, 13, 9, 3);
      ctx.fill();
      ctx.stroke();
    }

    const isUrgent = s.timer <= 10 && s.mode === "playing";
    const timerColor = s.timerFlash > 0
      ? "#2eff9b"
      : isUrgent
      ? Math.floor(s.timeElapsed * 5) % 2 === 0
        ? "#ff5d7a"
        : "#ffb3c1"
      : "#ffffff";

    drawRoundedBox(
      G.ARENA.CX - 92,
      8,
      184,
      48,
      8,
      isUrgent ? "rgba(90, 14, 30, 0.72)" : "rgba(12, 28, 46, 0.85)",
      s.timerFlash > 0 ? "#2eff9b" : isUrgent ? "#ff5d7a" : "rgba(72, 219, 251, 0.4)",
      1.5
    );
    ctx.fillStyle = "#8cb4d4";
    ctx.font = "700 10px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("CONTAINMENT TIMER", G.ARENA.CX, 20);
    ctx.fillStyle = timerColor;
    ctx.font = "700 22px monospace";
    ctx.fillText(`${s.timer.toFixed(1)}s`, G.ARENA.CX, 41);

    if (s.timerFlash > 0 && s.lastTimerBonus > 0) {
      ctx.fillStyle = "#2eff9b";
      ctx.font = "700 12px monospace";
      ctx.textAlign = "left";
      ctx.fillText(`+${s.lastTimerBonus.toFixed(1)}s`, G.ARENA.CX + 98, 34);
    } else if (s.mode === "playing" || s.mode === "paused") {
      ctx.textAlign = "left";
      ctx.font = "700 11px 'Segoe UI', system-ui, sans-serif";
      ctx.fillStyle = s.warmupRemaining > 0 ? "#ffcf56" : "#ff78b4";
      ctx.fillText(
        s.warmupRemaining > 0 ? `TRAILS IN ${Math.ceil(s.warmupRemaining)}s` : "TRAILS CYCLING",
        G.ARENA.CX + 100,
        34
      );
    }

    ctx.textAlign = "right";
    ctx.fillStyle = s.combo >= 2 ? "#ffe57f" : "#95b8d4";
    ctx.font = "700 13px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(`COMBO x${s.combo}`, 714, 21);
    ctx.fillStyle = "#e6faff";
    ctx.font = "700 15px monospace";
    ctx.fillText(`SCORE ${s.score}`, 714, 43);

    ctx.textAlign = "left";
    ctx.font = "700 10px 'Segoe UI', system-ui, sans-serif";
    ctx.fillStyle = s.strobeActiveTimer > 0 ? "#2eff9b" : s.strobeEnergy >= 40 ? "#7ef9ff" : "#ffcf56";
    ctx.fillText(
      s.strobeActiveTimer > 0
        ? `STROBE ${s.strobeActiveTimer.toFixed(1)}s`
        : s.strobeEnergy >= 40
        ? "STROBE READY"
        : "RECHARGING",
      732,
      17
    );
    drawRoundedBox(732, 26, 98, 12, 4, "rgba(10, 22, 38, 0.95)", "rgba(72, 219, 251, 0.4)", 1);
    const fillPct = s.strobeActiveTimer > 0 ? s.strobeActiveTimer / 2.8 : s.strobeEnergy / 100;
    if (fillPct > 0.01) {
      drawRoundedBox(
        733.5,
        27.5,
        Math.max(4, 95 * fillPct),
        9,
        3,
        s.strobeActiveTimer > 0 ? "#2eff9b" : s.strobeEnergy >= 40 ? "#38e8ff" : "#ffcf56",
        null
      );
    }

    addButton("hud_pause", 838, 12, 34, 40, s.mode === "paused" ? "▶" : "II", "secondary", () => {
      G.togglePause();
    });
    addButton("hud_mute", 876, 12, 36, 40, G.sound.muted ? "OFF" : "SFX", "secondary", () => {
      G.sound.toggleMute();
    });
    addButton("hud_restart", 916, 12, 32, 40, "R", "secondary", () => {
      if (s.mode !== "title") G.loadLevel(s.levelIndex, false);
    });

    ctx.fillStyle = "rgba(7, 15, 28, 0.88)";
    ctx.fillRect(0, G.ARENA.FOOTER_BOTTOM, G.ARENA.WIDTH, G.ARENA.HEIGHT - G.ARENA.FOOTER_BOTTOM);
    ctx.strokeStyle = "rgba(72, 219, 251, 0.2)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, G.ARENA.FOOTER_BOTTOM);
    ctx.lineTo(G.ARENA.WIDTH, G.ARENA.FOOTER_BOTTOM);
    ctx.stroke();
    ctx.fillStyle = "#8cb4d4";
    ctx.font = "600 11.5px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      "MOVE/AIM: Mouse or A/D + W/S   |   FLASH: Click / Space   |   STROBE: Right-Click / Shift / E   |   P: Pause   |   R: Restart   |   M: Mute",
      G.ARENA.CX,
      G.ARENA.FOOTER_BOTTOM + 15
    );
  }

  function drawOverlayCard() {
    const s = G.state;
    if (s.mode === "playing") return;

    ctx.fillStyle = "rgba(4, 9, 18, 0.72)";
    ctx.fillRect(0, G.ARENA.HUD_TOP, G.ARENA.WIDTH, G.ARENA.FOOTER_BOTTOM - G.ARENA.HUD_TOP);

    if (s.mode === "title") {
      const cw = 560;
      const ch = 404;
      const cx = (G.ARENA.WIDTH - cw) / 2;
      const cy = 142;

      drawRoundedBox(cx, cy, cw, ch, 14, "rgba(10, 22, 38, 0.94)", "rgba(72, 219, 251, 0.55)", 2);
      ctx.textAlign = "center";
      ctx.fillStyle = "#7ef9ff";
      ctx.font = "700 12px monospace";
      ctx.fillText("HALF-LIFE STROBOSCOPE ARCADE", G.ARENA.CX, cy + 30);

      ctx.fillStyle = "#ffffff";
      ctx.font = "800 32px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText("ISOTOPE STROBOSCOPE", G.ARENA.CX, cy + 64);

      ctx.fillStyle = "#a5cce8";
      ctx.font = "500 13.5px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText("Freeze fast-spinning cyclotron gears at green Boarding Gaps to stabilize the ring.", G.ARENA.CX, cy + 96);

      [
        { badge: "FLASH DISC", color: "#38e8ff", desc: "Left-Click / Space when a gear's green gap aligns with its bracket." },
        { badge: "HALF-LIFE", color: "#2eff9b", desc: "Right-Click / Shift to emit a strobe pulse that halves gear spin speed." },
        { badge: "COMBO +TIME", color: "#ffe57f", desc: "Chain clean freezes past decaying particle trails to extend the timer!" },
      ].forEach((row, i) => {
        const ry = cy + 122 + i * 52;
        drawRoundedBox(cx + 34, ry, cw - 68, 42, 8, "rgba(18, 38, 62, 0.8)", "rgba(72, 219, 251, 0.22)", 1);
        drawRoundedBox(cx + 44, ry + 9, 102, 24, 5, "rgba(10, 22, 38, 0.95)", row.color, 1.2);
        ctx.fillStyle = row.color;
        ctx.font = "700 11px monospace";
        ctx.textAlign = "center";
        ctx.fillText(row.badge, cx + 95, ry + 21);
        ctx.fillStyle = "#d9eeff";
        ctx.font = "500 12.5px 'Segoe UI', system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(row.desc, cx + 158, ry + 21);
      });

      ctx.textAlign = "center";
      ctx.fillStyle = "#8cb4d4";
      ctx.font = "700 12px monospace";
      ctx.fillText(
        `BEST SCORE: ${s.best.bestScore}   •   BEST RANK: ${s.best.bestRank}`,
        G.ARENA.CX,
        cy + 298
      );

      addButton("start_l1", cx + 44, cy + 324, 226, 46, "START LEVEL 1 (TUTORIAL)", "primary", () => G.loadLevel(0, false));
      addButton("start_l2", cx + 290, cy + 324, 226, 46, "PLAY LEVEL 2 (FINALE)", "secondary", () => G.loadLevel(1, false));
    } else if (s.mode === "paused") {
      const cw = 420;
      const ch = 252;
      const cx = (G.ARENA.WIDTH - cw) / 2;
      const cy = 210;

      drawRoundedBox(cx, cy, cw, ch, 14, "rgba(10, 22, 38, 0.96)", "#48dbfb", 2);
      ctx.textAlign = "center";
      ctx.fillStyle = "#7ef9ff";
      ctx.font = "700 12px monospace";
      ctx.fillText("CONTAINMENT PAUSED", G.ARENA.CX, cy + 36);
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 28px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText("CHAMBER ON HOLD", G.ARENA.CX, cy + 74);
      ctx.fillStyle = "#a5cce8";
      ctx.font = "500 13.5px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText("Press P or Esc to resume the stroboscope rig.", G.ARENA.CX, cy + 114);

      addButton("resume_btn", cx + 44, cy + 152, 160, 44, "RESUME [P]", "emerald", () => G.togglePause());
      addButton("pause_restart", cx + 216, cy + 152, 160, 44, "RESTART [R]", "secondary", () => G.loadLevel(s.levelIndex, false));
      addButton("pause_title", cx + 120, cy + 204, 180, 34, "TITLE SCREEN", "secondary", () => G.initTitlePreview());
    } else if (s.mode === "level_clear") {
      const cw = 480;
      const ch = 300;
      const cx = (G.ARENA.WIDTH - cw) / 2;
      const cy = 190;

      drawRoundedBox(cx, cy, cw, ch, 14, "rgba(10, 26, 36, 0.95)", "#2eff9b", 2);
      ctx.textAlign = "center";
      ctx.fillStyle = "#2eff9b";
      ctx.font = "700 13px monospace";
      ctx.fillText("TUTORIAL CHAMBER STABILIZED", G.ARENA.CX, cy + 36);
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 28px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText("LEVEL 1 COMPLETE", G.ARENA.CX, cy + 72);
      const accuracy = s.shotsFired > 0 ? Math.round((s.cleanPasses / s.shotsFired) * 100) : 100;
      ctx.fillStyle = "#cbe8ff";
      ctx.font = "600 14px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(`Time Left: ${s.timer.toFixed(1)}s   •   Max Combo: x${s.maxCombo}   •   Accuracy: ${accuracy}%`, G.ARENA.CX, cy + 120);
      ctx.fillStyle = "#ffe57f";
      ctx.font = "700 18px monospace";
      ctx.fillText(`TOTAL SCORE: ${s.score}`, G.ARENA.CX, cy + 156);
      ctx.fillStyle = "#ff9ac6";
      ctx.font = "600 12.5px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText("Next: High-Pressure Finale — active particle trails & faster gears!", G.ARENA.CX, cy + 194);
      addButton("next_l2", cx + 44, cy + 224, 228, 46, "ENTER LEVEL 2 [SPACE]", "emerald", () => G.loadLevel(1, true));
      addButton("replay_l1", cx + 286, cy + 224, 150, 46, "REPLAY [R]", "secondary", () => G.loadLevel(0, false));
    } else if (s.mode === "victory") {
      const cw = 500;
      const ch = 330;
      const cx = (G.ARENA.WIDTH - cw) / 2;
      const cy = 175;

      drawRoundedBox(cx, cy, cw, ch, 14, "rgba(10, 26, 38, 0.95)", "#2eff9b", 2.2);
      ctx.textAlign = "center";
      ctx.fillStyle = "#2eff9b";
      ctx.font = "700 13px monospace";
      ctx.fillText("ALL CYCLOTRON RINGS LOCKED", G.ARENA.CX, cy + 36);
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 28px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText("CHAMBER STABILIZED — VICTORY!", G.ARENA.CX, cy + 72);
      const accuracy = s.shotsFired > 0 ? Math.round((s.cleanPasses / s.shotsFired) * 100) : 100;
      const grade = G.computeRank(s.score);
      ctx.fillStyle = "#ffe57f";
      ctx.font = "800 40px monospace";
      ctx.fillText(`RANK ${grade}`, G.ARENA.CX, cy + 128);
      ctx.fillStyle = "#cbe8ff";
      ctx.font = "600 14px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(`Time Left: ${s.timer.toFixed(1)}s   •   Best Combo: x${s.maxCombo}   •   Accuracy: ${accuracy}%`, G.ARENA.CX, cy + 174);
      ctx.fillStyle = "#7ef9ff";
      ctx.font = "700 19px monospace";
      ctx.fillText(`FINAL SCORE: ${s.score}`, G.ARENA.CX, cy + 206);
      ctx.fillStyle = "#8cb4d4";
      ctx.font = "700 12px monospace";
      ctx.fillText(`ALL-TIME BEST: ${s.best.bestScore} (RANK ${s.best.bestRank})`, G.ARENA.CX, cy + 232);
      addButton("play_again", cx + 44, cy + 256, 200, 46, "PLAY AGAIN (LVL 1)", "emerald", () => G.loadLevel(0, false));
      addButton("retry_l2", cx + 258, cy + 256, 198, 46, "RETRY LEVEL 2 [R]", "secondary", () => G.loadLevel(1, false));
    } else if (s.mode === "game_over") {
      const cw = 470;
      const ch = 286;
      const cx = (G.ARENA.WIDTH - cw) / 2;
      const cy = 196;

      drawRoundedBox(cx, cy, cw, ch, 14, "rgba(32, 10, 20, 0.95)", "#ff5d7a", 2);
      ctx.textAlign = "center";
      ctx.fillStyle = "#ff5d7a";
      ctx.font = "700 13px monospace";
      ctx.fillText("COUNTDOWN EXPIRED", G.ARENA.CX, cy + 36);
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 28px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText("CONTAINMENT BREACH", G.ARENA.CX, cy + 74);
      const lockedCount = s.gears.filter((g) => g.frozen).length;
      ctx.fillStyle = "#f2c6d4";
      ctx.font = "600 14px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(`Units Locked: ${lockedCount} / ${s.gears.length}   •   Best Combo: x${s.maxCombo}`, G.ARENA.CX, cy + 124);
      ctx.fillStyle = "#ffe57f";
      ctx.font = "700 18px monospace";
      ctx.fillText(`SCORE: ${s.score}`, G.ARENA.CX, cy + 162);
      addButton("retry_cur", cx + 44, cy + 206, 186, 46, "RESTART LEVEL [R]", "primary", () => G.loadLevel(s.levelIndex, false));
      addButton("to_title", cx + 244, cy + 206, 182, 46, "TITLE SCREEN", "secondary", () => G.initTitlePreview());
    }
  }

  G.drawScene = function () {
    const s = G.state;
    s.uiButtons = [];
    ctx.save();
    if (s.screenShake > 0) {
      ctx.translate((Math.random() - 0.5) * s.screenShake, (Math.random() - 0.5) * s.screenShake);
    }

    const strobeFactor = s.strobeActiveTimer > 0 ? Math.min(1, s.strobeActiveTimer / 0.5) : 0;
    drawChamberBackground(strobeFactor);

    if (s.chamberFlash > 0) {
      ctx.fillStyle = `rgba(126, 249, 255, ${s.chamberFlash * 0.28})`;
      ctx.fillRect(0, G.ARENA.HUD_TOP, G.ARENA.WIDTH, G.ARENA.FOOTER_BOTTOM - G.ARENA.HUD_TOP);
    }

    for (const w of s.waves) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, w.life / w.maxLife);
      ctx.strokeStyle = w.color;
      ctx.lineWidth = w.lineWidth;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const trail of s.trails) drawParticleTrail(trail);
    for (const gear of s.gears) drawGearUnit(gear, !gear.frozen && G.isGearAligned(gear), strobeFactor);

    for (const disc of s.discs) {
      ctx.save();
      if (disc.history.length > 1) {
        for (let i = 0; i < disc.history.length; i++) {
          const p = disc.history[i];
          ctx.fillStyle = `rgba(110, 248, 255, ${((i + 1) / disc.history.length) * 0.45})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 4 * ((i + 1) / disc.history.length), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.translate(disc.x, disc.y);
      ctx.rotate(disc.spin);
      ctx.drawImage(G.sprites.disc, -20, -20);
      ctx.restore();
    }

    drawStroboscopeRig();

    for (const p of s.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const ft of s.floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (ft.life / ft.maxLife) * 1.4);
      ctx.fillStyle = ft.color;
      ctx.font = `800 ${Math.round(13 * ft.scale)}px 'Segoe UI', system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
      ctx.shadowBlur = 4;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    ctx.restore();
    drawHUD();
    drawOverlayCard();
  };
})(window);
