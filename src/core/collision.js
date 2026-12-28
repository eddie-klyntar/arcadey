import { clamp } from "./math.js";

export const Collision2D = Object.freeze({
  pointInRect(point, rect) {
    return point.x >= rect.x && point.x <= rect.x + rect.width && point.y >= rect.y && point.y <= rect.y + rect.height;
  },

  rectRect(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  },

  circleCircle(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const radius = a.radius + b.radius;
    return dx * dx + dy * dy <= radius * radius;
  },

  circleRect(circle, rect) {
    const x = clamp(circle.x, rect.x, rect.x + rect.width);
    const y = clamp(circle.y, rect.y, rect.y + rect.height);
    const dx = circle.x - x, dy = circle.y - y;
    return dx * dx + dy * dy <= circle.radius * circle.radius;
  },

  pointInCircle(point, circle) {
    const dx = point.x - circle.x, dy = point.y - circle.y;
    return dx * dx + dy * dy <= circle.radius * circle.radius;
  },

  segmentCircle(start, end, circle) {
    const dx = end.x - start.x, dy = end.y - start.y;
    const lengthSq = dx * dx + dy * dy;
    const t = lengthSq === 0 ? 0 : clamp(((circle.x - start.x) * dx + (circle.y - start.y) * dy) / lengthSq, 0, 1);
    const closest = { x: start.x + t * dx, y: start.y + t * dy };
    const ox = circle.x - closest.x, oy = circle.y - closest.y;
    return ox * ox + oy * oy <= circle.radius * circle.radius;
  },

  aabbPenetration(a, b) {
    if (!this.rectRect(a, b)) return null;
    const overlapLeft = a.x + a.width - b.x;
    const overlapRight = b.x + b.width - a.x;
    const overlapTop = a.y + a.height - b.y;
    const overlapBottom = b.y + b.height - a.y;
    const overlapX = Math.min(overlapLeft, overlapRight);
    const overlapY = Math.min(overlapTop, overlapBottom);
    if (overlapX < overlapY) {
      return { x: overlapLeft < overlapRight ? -overlapX : overlapX, y: 0, depth: overlapX, axis: "x" };
    }
    return { x: 0, y: overlapTop < overlapBottom ? -overlapY : overlapY, depth: overlapY, axis: "y" };
  },

  clampPoint(point, bounds) {
    return {
      x: clamp(point.x, bounds.x, bounds.x + bounds.width),
      y: clamp(point.y, bounds.y, bounds.y + bounds.height)
    };
  }
});
