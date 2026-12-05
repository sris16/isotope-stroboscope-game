(function (global) {
  "use strict";

  const G = (global.IsotopeGame = global.IsotopeGame || {});

  function bootstrap() {
    const canvas = document.getElementById("gameCanvas");
    if (!canvas) return;

    G.initRenderer(canvas);
    G.initInput(canvas);
    G.initTitlePreview();

    let lastTimestamp = performance.now();
    function loop(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));
      lastTimestamp = now;

      if (G.state.mode === "playing") {
        G.updatePlaying(dt);
      }
      G.updateVisualFX(dt);
      G.drawScene();
      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})(window);
