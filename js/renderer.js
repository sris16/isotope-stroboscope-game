(function (global) {
  "use strict";

  const G = (global.IsotopeGame = global.IsotopeGame || {});

  let canvas = null;
  let ctx = null;

  G.initRenderer = function (canvasEl) {
    canvas = canvasEl;
    ctx = canvasEl.getContext("2d");
  };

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

  G.drawScene = function () {
    const s = G.state;
    s.uiButtons = [];
    const strobeFactor = s.strobeActiveTimer > 0 ? Math.min(1, s.strobeActiveTimer / 0.5) : 0;
    drawChamberBackground(strobeFactor);
  };
})(window);
