(function (global) {
  "use strict";

  const G = (global.IsotopeGame = global.IsotopeGame || {});
  const DEG = Math.PI / 180;

  G.DEG = DEG;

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
