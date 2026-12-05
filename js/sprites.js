(function (global) {
  "use strict";

  const G = (global.IsotopeGame = global.IsotopeGame || {});

  function createShutterDiscSprite() {
    const size = 40;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const g = c.getContext("2d");
    const cx = size / 2;
    const cy = size / 2;

    const glow = g.createRadialGradient(cx, cy, 2, cx, cy, 18);
    glow.addColorStop(0, "rgba(210, 255, 255, 1)");
    glow.addColorStop(0.35, "rgba(56, 232, 255, 0.85)");
    glow.addColorStop(1, "rgba(56, 232, 255, 0)");
    g.fillStyle = glow;
    g.beginPath();
    g.arc(cx, cy, 18, 0, Math.PI * 2);
    g.fill();

    g.save();
    g.translate(cx, cy);
    g.strokeStyle = "#ffffff";
    g.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      g.rotate(Math.PI / 2);
      g.beginPath();
      g.arc(0, 0, 9.5, -0.35, 0.45);
      g.stroke();
    }
    g.fillStyle = "#e6ffff";
    g.beginPath();
    g.arc(0, 0, 4.2, 0, Math.PI * 2);
    g.fill();
    g.restore();

    return c;
  }

  G.sprites = {
    disc: createShutterDiscSprite(),
  };
})(window);
