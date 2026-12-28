import { clamp, lerp } from "./math.js";

export const Easings = Object.freeze({
  linear: t => t,
  inQuad: t => t * t,
  outQuad: t => t * (2 - t),
  inOutQuad: t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  outCubic: t => 1 - Math.pow(1 - t, 3),
  outBack: t => {
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
  outElastic: t => t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI) / 3) + 1
});

export class AnimationSystem {
  constructor() {
    this.tweens = new Set();
    this.pending = [];
    this.updating = false;
  }

  to(target, properties, options = {}) {
    if (!target || typeof target !== "object") throw new TypeError("Animation target must be an object.");
    const duration = Math.max(0, Number(options.duration) || 0);
    const tween = {
      target,
      from: {},
      to: {},
      elapsed: 0,
      duration,
      delay: Math.max(0, Number(options.delay) || 0),
      ease: typeof options.ease === "function" ? options.ease : (Easings[options.ease] || Easings.outCubic),
      onUpdate: options.onUpdate,
      onComplete: options.onComplete,
      cancelled: false
    };
    Object.keys(properties || {}).forEach(key => {
      const start = Number(target[key]);
      const end = Number(properties[key]);
      if (Number.isFinite(start) && Number.isFinite(end)) {
        tween.from[key] = start;
        tween.to[key] = end;
      }
    });
    if (!Object.keys(tween.to).length) return { cancel() {}, tween };
    const add = () => this.tweens.add(tween);
    if (this.updating) this.pending.push(add);
    else add();
    return {
      tween,
      cancel: () => {
        tween.cancelled = true;
        this.tweens.delete(tween);
      }
    };
  }

  update(dtMs) {
    const dt = Math.max(0, Number(dtMs) || 0);
    this.updating = true;
    for (const tween of [...this.tweens]) {
      if (tween.cancelled) {
        this.tweens.delete(tween);
        continue;
      }
      if (tween.delay > 0) {
        tween.delay = Math.max(0, tween.delay - dt);
        continue;
      }
      tween.elapsed += dt;
      const progress = tween.duration === 0 ? 1 : clamp(tween.elapsed / tween.duration, 0, 1);
      const eased = tween.ease(progress);
      Object.keys(tween.to).forEach(key => {
        tween.target[key] = lerp(tween.from[key], tween.to[key], eased);
      });
      if (typeof tween.onUpdate === "function") tween.onUpdate(progress, tween.target);
      if (progress >= 1) {
        this.tweens.delete(tween);
        if (typeof tween.onComplete === "function") tween.onComplete(tween.target);
      }
    }
    this.updating = false;
    this.pending.splice(0).forEach(add => add());
  }

  cancelAll() {
    this.tweens.forEach(tween => { tween.cancelled = true; });
    this.tweens.clear();
    this.pending.length = 0;
  }

  get size() {
    return this.tweens.size + this.pending.length;
  }
}
