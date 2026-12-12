(function (SD) {
  function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function pointInRect(point, rect) {
    return point.x >= rect.x && point.x <= rect.x + rect.w &&
      point.y >= rect.y && point.y <= rect.y + rect.h;
  }

  function pointInPolygon(point, polygon) {
    var inside = false;
    for (var i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      var a = polygon[i], b = polygon[j];
      var crosses = (a.y > point.y) !== (b.y > point.y) &&
        point.x < (b.x - a.x) * (point.y - a.y) / ((b.y - a.y) || 0.000001) + a.x;
      if (crosses) inside = !inside;
    }
    return inside;
  }

  function orientation(a, b, c) {
    var value = (b.y - a.y) * (c.x - b.x) - (b.x - a.x) * (c.y - b.y);
    if (Math.abs(value) < 0.000001) return 0;
    return value > 0 ? 1 : 2;
  }

  function onSegment(a, b, c) {
    return b.x <= Math.max(a.x, c.x) + 0.000001 && b.x + 0.000001 >= Math.min(a.x, c.x) &&
      b.y <= Math.max(a.y, c.y) + 0.000001 && b.y + 0.000001 >= Math.min(a.y, c.y);
  }

  function segmentsIntersect(p1, q1, p2, q2) {
    var o1 = orientation(p1, q1, p2), o2 = orientation(p1, q1, q2);
    var o3 = orientation(p2, q2, p1), o4 = orientation(p2, q2, q1);
    if (o1 !== o2 && o3 !== o4) return true;
    return (o1 === 0 && onSegment(p1, p2, q1)) ||
      (o2 === 0 && onSegment(p1, q2, q1)) ||
      (o3 === 0 && onSegment(p2, p1, q2)) ||
      (o4 === 0 && onSegment(p2, q1, q2));
  }

  function segmentIntersectsRect(start, end, rect) {
    if (pointInRect(start, rect) || pointInRect(end, rect)) return true;
    var topLeft = { x: rect.x, y: rect.y };
    var topRight = { x: rect.x + rect.w, y: rect.y };
    var bottomRight = { x: rect.x + rect.w, y: rect.y + rect.h };
    var bottomLeft = { x: rect.x, y: rect.y + rect.h };
    return segmentsIntersect(start, end, topLeft, topRight) ||
      segmentsIntersect(start, end, topRight, bottomRight) ||
      segmentsIntersect(start, end, bottomRight, bottomLeft) ||
      segmentsIntersect(start, end, bottomLeft, topLeft);
  }

  function rectPolygon(rect) {
    return [
      { x: rect.x, y: rect.y },
      { x: rect.x + rect.w, y: rect.y },
      { x: rect.x + rect.w, y: rect.y + rect.h },
      { x: rect.x, y: rect.y + rect.h }
    ];
  }

  function polygonsIntersect(first, second) {
    for (var i = 0; i < first.length; i++) {
      if (pointInPolygon(first[i], second)) return true;
    }
    for (var j = 0; j < second.length; j++) {
      if (pointInPolygon(second[j], first)) return true;
    }
    for (var a = 0; a < first.length; a++) {
      var aNext = first[(a + 1) % first.length];
      for (var b = 0; b < second.length; b++) {
        if (segmentsIntersect(first[a], aNext, second[b], second[(b + 1) % second.length])) return true;
      }
    }
    return false;
  }

  function rectCoveredByZones(rect, zones) {
    var xEdges = [rect.x, rect.x + rect.w];
    zones.forEach(function (zone) {
      var left = Math.max(rect.x, zone.x), right = Math.min(rect.x + rect.w, zone.x + zone.w);
      if (right > left) xEdges.push(left, right);
    });
    xEdges.sort(function (a, b) { return a - b; });
    var uniqueEdges = xEdges.filter(function (edge, index) {
      return index === 0 || Math.abs(edge - xEdges[index - 1]) > 0.000001;
    });
    var coveredArea = 0;
    for (var i = 0; i < uniqueEdges.length - 1; i++) {
      var leftEdge = uniqueEdges[i], rightEdge = uniqueEdges[i + 1];
      if (rightEdge <= leftEdge) continue;
      var middle = (leftEdge + rightEdge) / 2;
      var intervals = zones.filter(function (zone) {
        return zone.x <= middle && zone.x + zone.w >= middle &&
          zone.y < rect.y + rect.h && zone.y + zone.h > rect.y;
      }).map(function (zone) {
        return [Math.max(rect.y, zone.y), Math.min(rect.y + rect.h, zone.y + zone.h)];
      }).sort(function (a, b) { return a[0] - b[0]; });
      var coveredHeight = 0, start = null, end = null;
      intervals.forEach(function (interval) {
        if (start === null) {
          start = interval[0]; end = interval[1];
        } else if (interval[0] <= end) {
          end = Math.max(end, interval[1]);
        } else {
          coveredHeight += end - start;
          start = interval[0]; end = interval[1];
        }
      });
      if (start !== null) coveredHeight += end - start;
      coveredArea += (rightEdge - leftEdge) * coveredHeight;
    }
    return coveredArea >= rect.w * rect.h - 0.01;
  }

  SD.Collision = {
    rectsOverlap: rectsOverlap,
    pointInRect: pointInRect,
    pointInPolygon: pointInPolygon,
    segmentsIntersect: segmentsIntersect,
    segmentIntersectsRect: segmentIntersectsRect,
    rectPolygon: rectPolygon,
    polygonsIntersect: polygonsIntersect,
    rectCoveredByZones: rectCoveredByZones
  };
})(window.ShadowDisguise = window.ShadowDisguise || {});
