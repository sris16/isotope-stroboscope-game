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

  G.drawScene = function () {
    const s = G.state;
    s.uiButtons = [];
    const strobeFactor = s.strobeActiveTimer > 0 ? Math.min(1, s.strobeActiveTimer / 0.5) : 0;
    drawChamberBackground(strobeFactor);
    for (const trail of s.trails) drawParticleTrail(trail);
    for (const gear of s.gears) drawGearUnit(gear, !gear.frozen && G.isGearAligned(gear), strobeFactor);
    drawStroboscopeRig();
  };
})(window);
