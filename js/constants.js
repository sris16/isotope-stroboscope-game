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
