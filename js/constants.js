(function (global) {
  "use strict";

  const G = (global.IsotopeGame = global.IsotopeGame || {});
  const DEG = Math.PI / 180;

  G.DEG = DEG;
  G.STORAGE_KEY = "isotope_stroboscope_best_v1";

  G.ARENA = {
    WIDTH: 960,
    HEIGHT: 680,
    CX: 480,
    CY: 357,
    HUD_TOP: 64,
    FOOTER_BOTTOM: 650,
    CORE_RADIUS: 36,
    INNER_RING_RADIUS: 104,
    INNER_TRAIL_RADIUS: 143,
    MIDDLE_RING_RADIUS: 182,
    OUTER_TRAIL_RADIUS: 221,
    RIG_RAIL_RADIUS: 258,
  };

  G.LEVELS = [
    {
      id: 1,
      code: "LVL 01",
      title: "TUTORIAL CHAMBER",
      duration: 52,
      trailWarmup: 11,
      baseTimeBonus: 3.5,
      comboTimeStep: 0.6,
      discSpeed: 640,
      gears: [
        { ringRadius: G.ARENA.MIDDLE_RING_RADIUS, orbitAngle: -90 * DEG, radius: 29, teeth: 14, gapArc: 68 * DEG, spinSpeed: 2.15, initialAngle: 0.3 },
        { ringRadius: G.ARENA.MIDDLE_RING_RADIUS, orbitAngle: 30 * DEG, radius: 29, teeth: 14, gapArc: 66 * DEG, spinSpeed: -2.4, initialAngle: 2.1 },
        { ringRadius: G.ARENA.MIDDLE_RING_RADIUS, orbitAngle: 150 * DEG, radius: 29, teeth: 14, gapArc: 66 * DEG, spinSpeed: 2.65, initialAngle: 4.0 },
        { ringRadius: G.ARENA.INNER_RING_RADIUS, orbitAngle: 90 * DEG, radius: 27, teeth: 12, gapArc: 64 * DEG, spinSpeed: -2.75, initialAngle: 1.2 },
        { ringRadius: G.ARENA.INNER_RING_RADIUS, orbitAngle: -150 * DEG, radius: 27, teeth: 12, gapArc: 64 * DEG, spinSpeed: 2.95, initialAngle: 3.4 },
      ],
      trails: [
        { trackRadius: G.ARENA.OUTER_TRAIL_RADIUS, angle: 0 * DEG, orbitSpeed: 0.55, baseArc: 0.62, minScale: 0.42, halfLifePeriod: 6.0, phase: 0.0, thickness: 10 },
        { trackRadius: G.ARENA.INNER_TRAIL_RADIUS, angle: 180 * DEG, orbitSpeed: -0.72, baseArc: 0.54, minScale: 0.42, halfLifePeriod: 5.2, phase: 1.8, thickness: 9 },
      ],
    },
    {
      id: 2,
      code: "LVL 02",
      title: "CYCLOTRON FINALE",
      duration: 33,
      trailWarmup: 0,
      baseTimeBonus: 3.0,
      comboTimeStep: 0.75,
      discSpeed: 700,
      gears: [
        { ringRadius: G.ARENA.MIDDLE_RING_RADIUS, orbitAngle: -90 * DEG, radius: 27, teeth: 14, gapArc: 52 * DEG, spinSpeed: 3.25, initialAngle: 0.5 },
        { ringRadius: G.ARENA.MIDDLE_RING_RADIUS, orbitAngle: -18 * DEG, radius: 27, teeth: 14, gapArc: 50 * DEG, spinSpeed: -3.55, initialAngle: 1.9 },
        { ringRadius: G.ARENA.MIDDLE_RING_RADIUS, orbitAngle: 54 * DEG, radius: 27, teeth: 14, gapArc: 52 * DEG, spinSpeed: 3.7, initialAngle: 3.1 },
        { ringRadius: G.ARENA.MIDDLE_RING_RADIUS, orbitAngle: 126 * DEG, radius: 27, teeth: 14, gapArc: 50 * DEG, spinSpeed: -3.85, initialAngle: 4.4 },
        { ringRadius: G.ARENA.MIDDLE_RING_RADIUS, orbitAngle: 198 * DEG, radius: 27, teeth: 14, gapArc: 52 * DEG, spinSpeed: 3.45, initialAngle: 5.6 },
        { ringRadius: G.ARENA.INNER_RING_RADIUS, orbitAngle: -54 * DEG, radius: 25, teeth: 12, gapArc: 48 * DEG, spinSpeed: -4.1, initialAngle: 0.8 },
        { ringRadius: G.ARENA.INNER_RING_RADIUS, orbitAngle: 90 * DEG, radius: 25, teeth: 12, gapArc: 48 * DEG, spinSpeed: 4.35, initialAngle: 2.7 },
        { ringRadius: G.ARENA.INNER_RING_RADIUS, orbitAngle: 234 * DEG, radius: 25, teeth: 12, gapArc: 48 * DEG, spinSpeed: -4.45, initialAngle: 4.9 },
      ],
      trails: [
        { trackRadius: G.ARENA.OUTER_TRAIL_RADIUS, angle: 0 * DEG, orbitSpeed: 0.95, baseArc: 0.68, minScale: 0.35, halfLifePeriod: 4.2, phase: 0.0, thickness: 10 },
        { trackRadius: G.ARENA.OUTER_TRAIL_RADIUS, angle: 120 * DEG, orbitSpeed: 0.95, baseArc: 0.68, minScale: 0.35, halfLifePeriod: 4.2, phase: 1.4, thickness: 10 },
        { trackRadius: G.ARENA.OUTER_TRAIL_RADIUS, angle: 240 * DEG, orbitSpeed: 0.95, baseArc: 0.68, minScale: 0.35, halfLifePeriod: 4.2, phase: 2.8, thickness: 10 },
        { trackRadius: G.ARENA.INNER_TRAIL_RADIUS, angle: 45 * DEG, orbitSpeed: -1.25, baseArc: 0.64, minScale: 0.35, halfLifePeriod: 3.6, phase: 0.7, thickness: 9 },
        { trackRadius: G.ARENA.INNER_TRAIL_RADIUS, angle: 225 * DEG, orbitSpeed: -1.25, baseArc: 0.64, minScale: 0.35, halfLifePeriod: 3.6, phase: 2.5, thickness: 9 },
      ],
    },
  ];

  G.normalizeAngle = function (a) {
    const TWO_PI = Math.PI * 2;
    let res = a % TWO_PI;
    if (res < 0) res += TWO_PI;
    return res;
  };

  G.angleDiff = function (a, b) {
    let d = G.normalizeAngle(a - b);
    if (d > Math.PI) d -= Math.PI * 2;
    return d;
  };
})(window);
