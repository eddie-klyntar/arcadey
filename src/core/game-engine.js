import { GameLoop } from "./game-loop.js";
import { InputManager } from "./input-manager.js";
import { AudioManager } from "./audio-manager.js";
import { AnimationSystem } from "./animation-system.js";
import { ParticleSystem } from "./particle-system.js";
import { Camera2D } from "./camera-2d.js";
import { Collision2D } from "./collision.js";
import { SaveManager } from "./save-manager.js";

export class ArcadeyEngine {
  constructor({ canvas, logicalWidth = 640, logicalHeight = 420, audioEnabled = true } = {}) {
    if (!canvas) throw new Error("ArcadeyEngine requires the game canvas.");
    this.canvas = canvas;
    this.context = canvas.getContext("2d", { alpha: false });
    if (!this.context) throw new Error("Unable to create a 2D canvas context.");

    this.loop = new GameLoop({ stepMs: 1000 / 60, maxFrameMs: 100, maxSubSteps: 5 });
    this.input = new InputManager({ canvas, width: logicalWidth, height: logicalHeight });
    this.audio = new AudioManager({ enabled: audioEnabled });
    this.animations = new AnimationSystem();
    this.particles = new ParticleSystem();
    this.camera = new Camera2D({ width: logicalWidth, height: logicalHeight });
    this.collision = Collision2D;
    this.storage = new SaveManager();
    this.currentGame = null;
    this.currentGameId = null;
    this.paused = false;
    this.destroyed = false;
    this.frameCount = 0;
    this.elapsedMs = 0;
    this.lastError = null;
  }

  configureInput(options = {}) {
    this.input.configure(options);
  }

  start(game, options = {}) {
    if (this.destroyed) throw new Error("Cannot start a destroyed ArcadeyEngine.");
    if (!game || typeof game !== "object") throw new TypeError("A game instance is required.");
    this.stop();
    this.camera.reset();
    this.currentGame = game;
    this.currentGameId = options.id || null;
    this.paused = false;
    this.lastError = null;
    this.frameCount = 0;
    this.elapsedMs = 0;
    this.input.setGame(game);

    const update = typeof options.update === "function" ? options.update : dt => {
      if (typeof game.update === "function" && !game.ended) game.update(dt);
    };
    const render = typeof options.render === "function" ? options.render : () => {
      if (typeof game.draw === "function") game.draw();
    };

    this.loop.start({
      update: dt => {
        if (this.paused || !this.currentGame) return;
        this.elapsedMs += dt;
        this.animations.update(dt);
        this.particles.update(dt);
        update(dt);
      },
      render: alpha => {
        if (!this.currentGame) return;
        render(alpha);
        this.particles.draw(this.context);
        this.frameCount += 1;
      },
      onError: error => {
        this.lastError = error;
        this.stop();
        if (typeof options.onError === "function") options.onError(error);
        else window.dispatchEvent(new CustomEvent("arcadey:engine-error", { detail: { error, id: this.currentGameId } }));
      }
    });
    return game;
  }

  pause() {
    if (!this.currentGame || this.paused) return false;
    this.paused = true;
    this.input.clear();
    return true;
  }

  resume() {
    if (!this.currentGame || !this.paused) return false;
    this.paused = false;
    return true;
  }

  togglePause() {
    return this.paused ? this.resume() : this.pause();
  }

  stop() {
    this.loop.stop();
    const previousGame = this.currentGame;
    this.input.setGame(null);
    this.animations.cancelAll();
    this.particles.clear();
    if (previousGame && typeof previousGame.onDestroy === "function") {
      try { previousGame.onDestroy(); }
      catch (error) { console.warn("[Arcadey] Game cleanup failed.", error); }
    }
    this.currentGame = null;
    this.currentGameId = null;
    this.paused = false;
  }

  destroy() {
    if (this.destroyed) return;
    this.stop();
    this.loop.destroy();
    this.input.destroy();
    this.audio.destroy();
    this.destroyed = true;
  }

  get running() {
    return this.loop.running;
  }
}

export function createArcadeyEngine(options) {
  return new ArcadeyEngine(options);
}
