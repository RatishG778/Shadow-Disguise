(function (SD) {
  var levels = {
    1: {
      name: 'Shadow Training Room',
      description: 'Learn the patrol rhythm. Move between the marked pools of deep shade.',
      start: { x: 77, y: 520 },
      exit: { x: 875, y: 62, w: 48, h: 62 },
      timeLimit: null,
      shadows: [
        { x: 38, y: 452, w: 178, h: 112, phase: 0 },
        { x: 238, y: 383, w: 154, h: 107, phase: 1 },
        { x: 425, y: 310, w: 164, h: 108, phase: 2 },
        { x: 620, y: 222, w: 157, h: 111, phase: 3 },
        { x: 786, y: 104, w: 146, h: 119, phase: 4 }
      ],
      lights: [
        { kind: 'circle', x: 310, y: 523, radius: 83 },
        { kind: 'circle', x: 540, y: 480, radius: 82 },
        { kind: 'circle', x: 688, y: 389, radius: 78 },
        { kind: 'circle', x: 385, y: 216, radius: 74 }
      ],
      obstacles: [
        { x: 295, y: 256, w: 68, h: 40, type: 'crate', label: 'SUPPLY' },
        { x: 515, y: 167, w: 86, h: 44, type: 'console', label: 'ARCHIVE' },
        { x: 733, y: 463, w: 72, h: 43, type: 'crate', label: 'CARGO' }
      ],
      movingObstacles: [],
      guards: [
        { route: [{ x: 295, y: 337 }, { x: 397, y: 337 }, { x: 397, y: 278 }, { x: 295, y: 278 }], speed: 43, range: 196, halfFov: 0.72, phase: 0 },
        { route: [{ x: 652, y: 163 }, { x: 792, y: 163 }, { x: 792, y: 279 }, { x: 652, y: 279 }], speed: 48, range: 215, halfFov: 0.7, phase: 1 }
      ]
    },
    2: {
      name: 'Shifting Shadows',
      description: 'The security grid is moving. Adapt quickly and reach the extraction door.',
      start: { x: 73, y: 520 },
      exit: { x: 875, y: 62, w: 48, h: 62 },
      timeLimit: 75,
      shadows: [
        { x: 36, y: 457, w: 174, h: 106, driftX: 12, phase: 0, rate: 1.15 },
        { x: 221, y: 380, w: 157, h: 105, driftY: 10, phase: 1.7, rate: 1.1 },
        { x: 404, y: 303, w: 163, h: 107, driftX: 16, phase: 2.4, rate: 1.25 },
        { x: 601, y: 218, w: 164, h: 108, driftY: 13, phase: .8, rate: 1.05 },
        { x: 786, y: 103, w: 146, h: 117, driftX: 7, phase: 2, rate: 1.15 },
        { x: 416, y: 477, w: 145, h: 87, driftX: 12, phase: 3, rate: .9 },
        { x: 789, y: 366, w: 141, h: 104, driftY: 9, phase: 1, rate: 1.2 }
      ],
      lights: [
        { kind: 'cone', x: 261, y: 111, angle: 1.08, spread: .38, range: 310, sweep: .72, sweepRate: .55, phase: 0.4 },
        { kind: 'cone', x: 554, y: 71, angle: 1.52, spread: .33, range: 335, sweep: .58, sweepRate: .68, phase: 2 },
        { kind: 'cone', x: 913, y: 286, angle: 2.7, spread: .4, range: 302, sweep: .65, sweepRate: .48, phase: 1.3 },
        { kind: 'circle', x: 347, y: 533, radius: 84, slideX: 44, slideRate: .46, phase: 2 }
      ],
      obstacles: [
        { x: 288, y: 251, w: 70, h: 48, type: 'console', label: 'RELAY' },
        { x: 509, y: 180, w: 72, h: 55, type: 'crate', label: 'CRATE' },
        { x: 702, y: 464, w: 82, h: 43, type: 'console', label: 'SERVER' },
        { x: 145, y: 258, w: 54, h: 46, type: 'crate', label: 'CRATE' }
      ],
      movingObstacles: [
        { x: 435, y: 438, w: 61, h: 35, type: 'drone', axis: 'x', amplitude: 86, rate: 1.15, phase: 0.7 },
        { x: 650, y: 389, w: 45, h: 49, type: 'drone', axis: 'y', amplitude: 44, rate: 1.4, phase: 2 }
      ],
      guards: [
        { route: [{ x: 280, y: 333 }, { x: 400, y: 333 }, { x: 400, y: 274 }, { x: 280, y: 274 }], speed: 51, range: 215, halfFov: .75, phase: .2 },
        { route: [{ x: 611, y: 155 }, { x: 790, y: 155 }, { x: 790, y: 280 }, { x: 611, y: 280 }], speed: 58, range: 226, halfFov: .76, phase: 1 },
        { route: [{ x: 465, y: 515 }, { x: 586, y: 515 }, { x: 586, y: 450 }, { x: 465, y: 450 }], speed: 49, range: 190, halfFov: .72, phase: 2 }
      ]
    }
  };

  SD.Levels = {
    get: function (number) { return levels[number]; },
    count: Object.keys(levels).length
  };
})(window.ShadowDisguise = window.ShadowDisguise || {});
