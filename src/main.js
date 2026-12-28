import { createArcadeyEngine } from "./core/game-engine.js";
import * as MathUtils from "./core/math.js";
import { createTowerStack } from "./games/tower-stack/game.js";
import { createDoodleHop } from "./games/doodle-hop/game.js";
import { createGemPop } from "./games/gem-pop/game.js";

const canvas = document.querySelector("#gameCanvas");
if (!canvas) throw new Error("Arcadey could not find #gameCanvas.");

const engine = createArcadeyEngine({
  canvas,
  logicalWidth: 640,
  logicalHeight: 420,
  audioEnabled: true
});

const runtime = Object.freeze({
  engine,
  input: engine.input,
  audio: engine.audio,
  animations: engine.animations,
  particles: engine.particles,
  camera: engine.camera,
  collision: engine.collision,
  storage: engine.storage,
  math: MathUtils,
  version: "2.0.0-engine"
});

window.ArcadeyRuntime = runtime;
window.ArcadeyGamePacks = Object.freeze({
  towerstack: environment => createTowerStack(environment),
  doodlehop: environment => createDoodleHop(environment),
  match3: environment => createGemPop(environment)
});
window.Arcadey = Object.freeze({
  version: runtime.version,
  engine,
  core: Object.freeze({
    GameLoop: engine.loop.constructor,
    InputManager: engine.input.constructor,
    AudioManager: engine.audio.constructor,
    AnimationSystem: engine.animations.constructor,
    ParticleSystem: engine.particles.constructor,
    Camera2D: engine.camera.constructor,
    Collision2D: engine.collision,
    SaveManager: engine.storage.constructor,
    math: MathUtils
  })
});

try {
  await import("./app.js");
  document.documentElement.dataset.arcadeyEngine = "ready";
  window.dispatchEvent(new CustomEvent("arcadey:ready", { detail: { version: runtime.version } }));
} catch (error) {
  document.documentElement.dataset.arcadeyEngine = "error";
  console.error("[Arcadey] Application failed to initialise.", error);
  const message = document.createElement("div");
  message.className = "engine-fatal-error";
  message.textContent = "Arcadey couldn't start. Refresh the page or check the browser console for details.";
  document.body.append(message);
}
