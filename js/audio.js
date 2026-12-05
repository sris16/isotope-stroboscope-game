(function (global) {
  "use strict";

  const G = (global.IsotopeGame = global.IsotopeGame || {});

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.lastTickSec = -1;
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        try {
          this.ctx = new AudioCtx();
        } catch (_e) {
          return null;
        }
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }

    playTone(type, startFreq, endFreq, duration, volume, delay = 0) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const t0 = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(startFreq, t0);
      if (endFreq !== startFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);
      }
      gain.gain.setValueAtTime(volume, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + duration + 0.01);
    }

    playFlash() {
      this.playTone("triangle", 760, 280, 0.095, 0.14);
    }

    playStrobePulse() {
      this.playTone("sine", 520, 130, 0.36, 0.15);
      this.playTone("square", 1040, 260, 0.26, 0.08);
    }

    playCleanFreeze(combo) {
      const base = 440 * Math.pow(1.075, Math.min(combo, 10));
      [base, base * 1.25, base * 1.5].forEach((freq, idx) => {
        this.playTone(idx === 0 ? "triangle" : "sine", freq, freq, 0.22, 0.13, idx * 0.04);
      });
    }

    playDeflect() {
      this.playTone("sawtooth", 210, 95, 0.15, 0.12);
    }

    playTrailBlock() {
      this.playTone("square", 160, 75, 0.18, 0.11);
    }

    playTrailsActivated() {
      this.playTone("triangle", 320, 640, 0.16, 0.12, 0);
      this.playTone("triangle", 480, 780, 0.18, 0.11, 0.08);
    }

    playPause(paused) {
      this.playTone("sine", paused ? 520 : 380, paused ? 380 : 560, 0.1, 0.09);
    }

    playTimerTick(secondsLeft) {
      const sec = Math.ceil(secondsLeft);
      if (sec === this.lastTickSec || sec > 10 || sec <= 0) return;
      this.lastTickSec = sec;
      this.playTone("sine", sec <= 3 ? 980 : 720, sec <= 3 ? 980 : 720, 0.06, 0.06);
    }

    playLevelClear() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        this.playTone("triangle", f, f, 0.35, 0.14, idx * 0.075);
      });
    }

    playGameOver() {
      [330, 261.6, 196, 146.8].forEach((f, idx) => {
        this.playTone("sawtooth", f, f, 0.25, 0.11, idx * 0.09);
      });
    }
  }

  G.sound = new SoundEngine();
})(window);
