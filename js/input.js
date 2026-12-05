(function (global) {
  "use strict";

  const G = (global.IsotopeGame = global.IsotopeGame || {});

  function toCanvasCoords(canvas, clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) * (G.ARENA.WIDTH / rect.width),
      y: (clientY - rect.top) * (G.ARENA.HEIGHT / rect.height),
    };
  }

  function findButtonAt(x, y) {
    const btns = G.state.uiButtons;
    for (let i = btns.length - 1; i >= 0; i--) {
      const b = btns[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
    }
    return null;
  }

  G.initInput = function (canvas) {
    const s = G.state;

    canvas.addEventListener("mousemove", (e) => {
      const pos = toCanvasCoords(canvas, e.clientX, e.clientY);
      s.input.mouseX = pos.x;
      s.input.mouseY = pos.y;
      s.input.lastInputMode = "mouse";
      const btn = findButtonAt(pos.x, pos.y);
      s.hoveredButtonId = btn ? btn.id : null;
      canvas.style.cursor = btn ? "pointer" : s.mode === "playing" ? "crosshair" : "default";
    });

    canvas.addEventListener("mousedown", (e) => {
      G.sound.ensureContext();
      const pos = toCanvasCoords(canvas, e.clientX, e.clientY);
      s.input.mouseX = pos.x;
      s.input.mouseY = pos.y;

      if (e.button === 0) {
        const btn = findButtonAt(pos.x, pos.y);
        if (btn) {
          btn.onClick();
          return;
        }
        if (s.mode === "playing") {
          s.input.lastInputMode = "mouse";
          G.fireShutterDisc();
        }
      } else if (e.button === 2 && s.mode === "playing") {
        G.triggerHalfLifeStrobe();
      }
    });

    canvas.addEventListener("contextmenu", (e) => e.preventDefault());

    window.addEventListener("keydown", (e) => {
      G.sound.ensureContext();
      s.input.keys[e.code] = true;

      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(e.code)) {
        e.preventDefault();
      }
      if (["KeyA", "KeyD", "KeyW", "KeyS", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.code)) {
        s.input.lastInputMode = "keyboard";
      }

      if (e.code === "KeyM") {
        G.sound.toggleMute();
        return;
      }

      if (e.code === "KeyP" || e.code === "Escape") {
        if (s.mode === "playing" || s.mode === "paused") {
          G.togglePause();
        }
        return;
      }

      if (e.code === "KeyR") {
        if (s.mode !== "title") G.loadLevel(s.levelIndex, false);
        return;
      }

      if (e.code === "Space" || e.code === "Enter") {
        if (s.transitionLock > 0) return;

        if (s.mode === "title") {
          G.loadLevel(0, false);
        } else if (s.mode === "level_clear") {
          G.loadLevel(1, true);
        } else if (s.mode === "victory") {
          G.loadLevel(0, false);
        } else if (s.mode === "game_over") {
          G.loadLevel(s.levelIndex, false);
        } else if (s.mode === "playing") {
          G.fireShutterDisc();
        }
        return;
      }

      if ((e.code === "ShiftLeft" || e.code === "ShiftRight" || e.code === "KeyE") && s.mode === "playing") {
        G.triggerHalfLifeStrobe();
      }
    });

    window.addEventListener("keyup", (e) => {
      s.input.keys[e.code] = false;
    });
  };
})(window);
