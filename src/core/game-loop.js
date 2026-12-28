const DEFAULT_STEP_MS = 1000 / 60;

export class GameLoop {
  constructor(options = {}) {
    this.stepMs = options.stepMs || DEFAULT_STEP_MS;
    this.maxFrameMs = options.maxFrameMs || 100;
    this.maxSubSteps = options.maxSubSteps || 5;
    this.requestFrame = options.requestFrame || (callback => requestAnimationFrame(callback));
    this.cancelFrame = options.cancelFrame || (id => cancelAnimationFrame(id));
    this.running = false;
    this.frameId = 0;
    this.lastTime = 0;
    this.accumulator = 0;
    this.tick = 0;
    this.update = null;
    this.render = null;
    this.onError = null;
    this.boundFrame = this.frame.bind(this);
    this.visibilityHandler = () => {
      if (document.hidden) {
        this.lastTime = 0;
        this.accumulator = 0;
      }
    };
  }

  start({ update, render, onError } = {}) {
    this.stop();
    this.update = typeof update === "function" ? update : () => {};
    this.render = typeof render === "function" ? render : () => {};
    this.onError = typeof onError === "function" ? onError : null;
    this.accumulator = 0;
    this.lastTime = 0;
    this.tick = 0;
    this.running = true;
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", this.visibilityHandler);
    }
    this.frameId = this.requestFrame(this.boundFrame);
  }

  frame(timestamp) {
    if (!this.running) return;
    this.frameId = this.requestFrame(this.boundFrame);

    if (typeof document !== "undefined" && document.hidden) {
      this.lastTime = timestamp;
      this.accumulator = 0;
      return;
    }

    if (!this.lastTime) this.lastTime = timestamp;
    const elapsed = Math.min(this.maxFrameMs, Math.max(0, timestamp - this.lastTime));
    this.lastTime = timestamp;
    this.accumulator += elapsed;

    let steps = 0;
    try {
      while (this.accumulator >= this.stepMs && steps < this.maxSubSteps) {
        this.update(this.stepMs, this.tick++);
        this.accumulator -= this.stepMs;
        steps += 1;
      }
      if (steps === this.maxSubSteps && this.accumulator >= this.stepMs) {
        this.accumulator %= this.stepMs;
      }
      this.render(this.accumulator / this.stepMs, elapsed);
    } catch (error) {
      this.stop();
      if (this.onError) this.onError(error);
      else queueMicrotask(() => { throw error; });
    }
  }

  stop() {
    this.running = false;
    if (this.frameId) this.cancelFrame(this.frameId);
    this.frameId = 0;
    this.lastTime = 0;
    this.accumulator = 0;
    if (typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", this.visibilityHandler);
    }
  }

  destroy() {
    this.stop();
    this.update = null;
    this.render = null;
    this.onError = null;
  }
}
