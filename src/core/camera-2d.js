import { clamp, damp } from "./math.js";

export class Camera2D {
  constructor({ width = 640, height = 420, x = width / 2, y = height / 2, zoom = 1 } = {}) {
    this.width = width;
    this.height = height;
    this.x = x;
    this.y = y;
    this.zoom = zoom;
    this.target = null;
    this.targetOptions = { smoothing: 9, offsetX: 0, offsetY: 0 };
    this.bounds = null;
    this.shakeTime = 0;
    this.shakeDuration = 0;
    this.shakeStrength = 0;
    this.shakeX = 0;
    this.shakeY = 0;
  }

  reset({ x = this.width / 2, y = this.height / 2, zoom = 1 } = {}) {
    this.x = x;
    this.y = y;
    this.zoom = clamp(Number(zoom) || 1, 0.2, 4);
    this.target = null;
    this.bounds = null;
    this.shakeTime = 0;
    this.shakeDuration = 0;
    this.shakeStrength = 0;
    this.shakeX = 0;
    this.shakeY = 0;
    return this;
  }

  lookAt(x, y) {
    this.x = x;
    this.y = y;
    this.target = null;
    return this;
  }

  follow(target, options = {}) {
    this.target = target || null;
    this.targetOptions = { ...this.targetOptions, ...options };
    return this;
  }

  setBounds(bounds = null) {
    this.bounds = bounds;
    return this;
  }

  setZoom(zoom) {
    this.zoom = clamp(Number(zoom) || 1, 0.2, 4);
    return this;
  }

  shake(strength = 5, duration = 180) {
    this.shakeStrength = Math.max(0, strength);
    this.shakeDuration = Math.max(1, duration);
    this.shakeTime = this.shakeDuration;
    return this;
  }

  update(dtMs) {
    if (this.target) {
      const tx = Number(this.target.x) + (this.targetOptions.offsetX || 0);
      const ty = Number(this.target.y) + (this.targetOptions.offsetY || 0);
      const smoothing = Math.max(0, this.targetOptions.smoothing || 0);
      this.x = damp(this.x, tx, smoothing, dtMs);
      this.y = damp(this.y, ty, smoothing, dtMs);
    }
    if (this.bounds) {
      const halfW = this.width / (2 * this.zoom);
      const halfH = this.height / (2 * this.zoom);
      this.x = this.bounds.width <= halfW * 2 ? this.bounds.width / 2 : clamp(this.x, halfW, this.bounds.width - halfW);
      this.y = this.bounds.height <= halfH * 2 ? this.bounds.height / 2 : clamp(this.y, halfH, this.bounds.height - halfH);
    }
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dtMs);
      const strength = this.shakeStrength * (this.shakeTime / this.shakeDuration);
      this.shakeX = (Math.random() * 2 - 1) * strength;
      this.shakeY = (Math.random() * 2 - 1) * strength;
    } else {
      this.shakeX = 0;
      this.shakeY = 0;
      this.shakeStrength = 0;
    }
  }

  apply(ctx) {
    ctx.translate(this.width / 2 + this.shakeX, this.height / 2 + this.shakeY);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.x, -this.y);
  }

  worldToScreen(x, y) {
    return {
      x: (x - this.x) * this.zoom + this.width / 2 + this.shakeX,
      y: (y - this.y) * this.zoom + this.height / 2 + this.shakeY
    };
  }

  screenToWorld(x, y) {
    return {
      x: (x - this.width / 2 - this.shakeX) / this.zoom + this.x,
      y: (y - this.height / 2 - this.shakeY) / this.zoom + this.y
    };
  }

  deadZoneFollow(target, zone = { left: 0.35, right: 0.65, top: 0.3, bottom: 0.7 }, dtMs = 16.67) {
    if (!target) return;
    const point = this.worldToScreen(target.x, target.y);
    const left = this.width * zone.left;
    const right = this.width * zone.right;
    const top = this.height * zone.top;
    const bottom = this.height * zone.bottom;
    let desiredX = this.x;
    let desiredY = this.y;
    if (point.x < left) desiredX -= (left - point.x) / this.zoom;
    else if (point.x > right) desiredX += (point.x - right) / this.zoom;
    if (point.y < top) desiredY -= (top - point.y) / this.zoom;
    else if (point.y > bottom) desiredY += (point.y - bottom) / this.zoom;
    const smoothing = Math.max(0, this.targetOptions.smoothing || 0);
    this.x = smoothing ? damp(this.x, desiredX, smoothing, dtMs) : desiredX;
    this.y = smoothing ? damp(this.y, desiredY, smoothing, dtMs) : desiredY;
    if (this.bounds) {
      const halfW = this.width / (2 * this.zoom);
      const halfH = this.height / (2 * this.zoom);
      this.x = this.bounds.width <= halfW * 2 ? this.bounds.width / 2 : clamp(this.x, halfW, this.bounds.width - halfW);
      this.y = this.bounds.height <= halfH * 2 ? this.bounds.height / 2 : clamp(this.y, halfH, this.bounds.height - halfH);
    }
  }
}
