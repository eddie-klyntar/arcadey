import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";

import { clamp, lerp, wrap, normalize, seededRandom } from "../src/core/math.js";
import { GameLoop } from "../src/core/game-loop.js";
import { AnimationSystem } from "../src/core/animation-system.js";
import { ParticleSystem } from "../src/core/particle-system.js";
import { Camera2D } from "../src/core/camera-2d.js";
import { Collision2D } from "../src/core/collision.js";
import { SaveManager } from "../src/core/save-manager.js";
import { calculateOverlap } from "../src/games/tower-stack/game.js";
import { nextPlatformPosition } from "../src/games/doodle-hop/game.js";
import { findMatchGroups, createStableBoard, hasLegalMove } from "../src/games/gem-pop/logic.js";
import { createTowerStack } from "../src/games/tower-stack/game.js";
import { createDoodleHop } from "../src/games/doodle-hop/game.js";
import { createGemPop } from "../src/games/gem-pop/game.js";
import { createSnake } from "../src/games/snake/game.js";
import { createPong } from "../src/games/pong/game.js";
import { createBreakout } from "../src/games/breakout/game.js";
import { createFlappy } from "../src/games/flappy/game.js";
import { createInvaders } from "../src/games/invaders/game.js";
import { createAsteroids } from "../src/games/asteroids/game.js";
import { createFrogger } from "../src/games/frogger/game.js";
import { createPacmaze } from "../src/games/pacmaze/game.js";
import { createGalaga } from "../src/games/galaga/game.js";
import { create2048 } from "../src/games/2048/game.js";
import { createMines } from "../src/games/mines/game.js";
import { createTicTacToe } from "../src/games/tictactoe/game.js";
import { createConnect4 } from "../src/games/connect4/game.js";
import { createMemory } from "../src/games/memory/game.js";
import { createSimon } from "../src/games/simon/game.js";
import { createGomoku } from "../src/games/gomoku/game.js";
import { createReversi } from "../src/games/reversi/game.js";
import { createSudoku } from "../src/games/sudoku/game.js";
import { createWordGuess } from "../src/games/wordguess/game.js";
import { createTetris } from "../src/games/tetris/game.js";
import { createWhack } from "../src/games/whack/game.js";
import { createMissileCommand } from "../src/games/missilecommand/game.js";
import { createLunarLander } from "../src/games/lunarlander/game.js";
import { createCentipede } from "../src/games/centipede/game.js";
import { createBomberGrid } from "../src/games/bombergrid/game.js";
import { createQbert } from "../src/games/qbert/game.js";
import { createBubbleShooter } from "../src/games/bubbleshooter/game.js";
import { createMarbleRun } from "../src/games/marblerun/game.js";
import { createPinball } from "../src/games/pinball/game.js";
import { createKnifeHit } from "../src/games/knifehit/game.js";
import { createFruitSlice } from "../src/games/fruitslice/game.js";
import { createJetpackDash } from "../src/games/jetpackdash/game.js";
import { createColorSwitch } from "../src/games/colorswitch/game.js";
import { createHelixDrop } from "../src/games/helixdrop/game.js";
import { createTrafficDash } from "../src/games/trafficdash/game.js";
import { createLaneRunner } from "../src/games/lanerunner/game.js";
import { createPlatformQuest } from "../src/games/platformquest/game.js";
import { createMiniGolf } from "../src/games/minigolf/game.js";
import { createPoolBreak } from "../src/games/poolbreak/game.js";
import { createSnakeArena } from "../src/games/snakearena/game.js";
import { createAsteroidDodge } from "../src/games/asteroiddodge/game.js";
import { createRhythmTap } from "../src/games/rhythmtap/game.js";
import { createBlockudoku } from "../src/games/blockudoku/game.js";
import { createColorLines } from "../src/games/colorlines/game.js";
import { createCheckers } from "../src/games/checkers/game.js";
import { createSolitaire } from "../src/games/solitaire/game.js";
import { createMahjongPairs } from "../src/games/mahjongpairs/game.js";
import { createThrees } from "../src/games/threes/game.js";
import { createLightsOut } from "../src/games/lightsout/game.js";
import { createPegSolitaire } from "../src/games/pegsolitaire/game.js";
import { createWaterSort } from "../src/games/watersort/game.js";
import { createParkingJam } from "../src/games/parkingjam/game.js";
import { createCheckers } from "../src/games/checkers/game.js";
import { createSolitaire } from "../src/games/solitaire/game.js";
import { createMahjongPairs } from "../src/games/mahjongpairs/game.js";
import { createThrees } from "../src/games/threes/game.js";
import { createLightsOut } from "../src/games/lightsout/game.js";
import { createPegSolitaire } from "../src/games/pegsolitaire/game.js";
import { createWaterSort } from "../src/games/watersort/game.js";
import { createParkingJam } from "../src/games/parkingjam/game.js";
import { InputManager } from "../src/core/input-manager.js";

test("math helpers handle bounds, wrapping and vectors", () => {
  assert.equal(clamp(12, 0, 10), 10);
  assert.equal(lerp(10, 20, 0.25), 12.5);
  assert.equal(wrap(-1, 0, 5), 4);
  assert.equal(wrap(6, 0, 5), 1);
  const vector = normalize(3, 4);
  assert.equal(vector.length, 5);
  assert.equal(vector.x, 0.6);
  assert.equal(vector.y, 0.8);
  const randomA = seededRandom(42);
  const randomB = seededRandom(42);
  assert.equal(randomA(), randomB());
});

test("fixed-step loop advances deterministic updates and stops cleanly", () => {
  let nextId = 1;
  const frames = new Map();
  let updates = 0;
  let renders = 0;
  const loop = new GameLoop({
    requestFrame(callback) {
      const id = nextId++;
      frames.set(id, callback);
      return id;
    },
    cancelFrame(id) { frames.delete(id); }
  });
  const flush = timestamp => {
    const entry = frames.entries().next().value;
    assert.ok(entry, "a frame should be queued");
    frames.delete(entry[0]);
    entry[1](timestamp);
  };
  loop.start({
    update(dt) {
      updates += 1;
      assert.equal(dt, 1000 / 60);
    },
    render() { renders += 1; }
  });
  flush(100);
  flush(117);
  assert.equal(updates, 1);
  assert.equal(renders, 2);
  assert.equal(loop.running, true);
  loop.stop();
  assert.equal(loop.running, false);
  assert.equal(frames.size, 0);
});

test("animation system interpolates values and completes once", () => {
  const animations = new AnimationSystem();
  const target = { x: 0 };
  let completions = 0;
  animations.to(target, { x: 100 }, {
    duration: 100,
    ease: "linear",
    onComplete() { completions += 1; }
  });
  animations.update(50);
  assert.equal(target.x, 50);
  animations.update(50);
  assert.equal(target.x, 100);
  assert.equal(completions, 1);
  assert.equal(animations.size, 0);
});

test("particle system emits, updates and expires bounded particles", () => {
  const particles = new ParticleSystem({ maxParticles: 10, random: () => 0.5 });
  particles.burst(20, 30, ["#fff", "#0ff"], 14, { lifeMin: 100, lifeMax: 100 });
  assert.equal(particles.size, 10);
  particles.update(50);
  assert.equal(particles.size, 10);
  particles.update(60);
  assert.equal(particles.size, 0);
});

test("camera follows targets and converts screen/world coordinates", () => {
  const camera = new Camera2D({ width: 640, height: 420 });
  const target = { x: 120, y: 80 };
  camera.follow(target, { smoothing: 12 });
  camera.update(1000);
  assert.ok(Math.abs(camera.x - target.x) < 1);
  assert.ok(Math.abs(camera.y - target.y) < 1);
  const screen = camera.worldToScreen(150, 100);
  const world = camera.screenToWorld(screen.x, screen.y);
  assert.ok(Math.abs(world.x - 150) < 1e-8);
  assert.ok(Math.abs(world.y - 100) < 1e-8);
});

test("camera respects world bounds", () => {
  const camera = new Camera2D({ width: 640, height: 420 });
  camera.lookAt(-500, 3000).setBounds({ width: 1200, height: 900 });
  camera.update(16);
  assert.ok(camera.x >= 320 && camera.x <= 880);
  assert.ok(camera.y >= 210 && camera.y <= 690);
});

test("collision helpers detect common 2D hit shapes", () => {
  assert.equal(Collision2D.rectRect(
    { x: 0, y: 0, width: 20, height: 20 },
    { x: 10, y: 10, width: 20, height: 20 }
  ), true);
  assert.equal(Collision2D.circleCircle(
    { x: 0, y: 0, radius: 5 },
    { x: 9, y: 0, radius: 5 }
  ), true);
  assert.equal(Collision2D.circleRect(
    { x: 5, y: 5, radius: 4 },
    { x: 9, y: 5, width: 8, height: 8 }
  ), true);
  assert.equal(Collision2D.segmentCircle(
    { x: 0, y: 0 },
    { x: 20, y: 0 },
    { x: 10, y: 2, radius: 3 }
  ), true);
});

test("save manager safely stores values and falls back to memory", () => {
  const storage = new SaveManager(null);
  assert.equal(storage.load("scores", null), null);
  assert.equal(storage.save("scores", { best: 42 }), true);
  assert.deepEqual(storage.load("scores", {}), { best: 42 });
  assert.equal(storage.has("scores"), true);
  assert.equal(storage.remove("scores"), true);
  assert.equal(storage.has("scores"), false);
});


test("input manager normalises pointer coordinates and dispatches game controls", () => {
  const previousWindow = globalThis.window;
  const windowListeners = new Map();
  globalThis.window = {
    addEventListener(type, handler) {
      if (!windowListeners.has(type)) windowListeners.set(type, new Set());
      windowListeners.get(type).add(handler);
    },
    removeEventListener(type, handler) {
      windowListeners.get(type)?.delete(handler);
    }
  };

  const canvasListeners = new Map();
  const canvas = {
    addEventListener(type, handler) {
      if (!canvasListeners.has(type)) canvasListeners.set(type, new Set());
      canvasListeners.get(type).add(handler);
    },
    removeEventListener(type, handler) {
      canvasListeners.get(type)?.delete(handler);
    },
    getBoundingClientRect() {
      return { left: 20, top: 10, width: 320, height: 210 };
    },
    setPointerCapture() {}
  };

  const calls = [];
  let enabled = true;
  let escaped = 0;
  const game = {
    keydown(event) { calls.push(["keydown", event.key]); },
    key(event) { calls.push(["key", event.key]); },
    keyup(event) { calls.push(["keyup", event.key]); },
    pointer(x, y, button) { calls.push(["pointer", x, y, button]); },
    move(x, y) { calls.push(["move", x, y]); },
    pointerUp(x, y) { calls.push(["pointerUp", x, y]); }
  };

  const input = new InputManager({ canvas, width: 640, height: 420 });
  input.configure({
    getGame: () => game,
    isEnabled: () => enabled,
    onEscape: () => { escaped += 1; }
  });
  input.setGame(game);

  const keyDown = windowListeners.get("keydown").values().next().value;
  const keyUp = windowListeners.get("keyup").values().next().value;
  keyDown({ key: "ArrowRight", repeat: false, preventDefault() {} });
  assert.equal(input.isDown("arrowright"), true);
  keyUp({ key: "ArrowRight" });
  assert.equal(input.isDown("ArrowRight"), false);

  const pointerDown = canvasListeners.get("pointerdown").values().next().value;
  const pointerMove = canvasListeners.get("pointermove").values().next().value;
  const pointerUp = canvasListeners.get("pointerup").values().next().value;
  pointerDown({ pointerId: 7, clientX: 120, clientY: 60, button: 0 });
  pointerMove({ clientX: 140, clientY: 80 });
  pointerUp({ pointerId: 7, clientX: 160, clientY: 100 });

  enabled = false;
  keyDown({ key: "Escape", repeat: false, preventDefault() {} });

  assert.deepEqual(calls, [
    ["keydown", "ArrowRight"],
    ["key", "ArrowRight"],
    ["keyup", "ArrowRight"],
    ["pointer", 200, 100, 0],
    ["move", 240, 140],
    ["pointerUp", 280, 180]
  ]);
  assert.equal(escaped, 1);

  input.destroy();
  if (previousWindow === undefined) delete globalThis.window;
  else globalThis.window = previousWindow;
});


test("camera dead-zone tracking and reset are deterministic", () => {
  const camera = new Camera2D({ width: 640, height: 420 });
  camera.lookAt(320, 210);
  camera.deadZoneFollow({ x: 600, y: 210 }, undefined, 1000);
  assert.ok(camera.x > 320);
  camera.reset();
  assert.equal(camera.x, 320);
  assert.equal(camera.y, 210);
  assert.equal(camera.zoom, 1);
});

test("catalogue retains 55 unique games and 100 unique themes", async () => {
  const source = await readFile(new URL("../src/app.js", import.meta.url), "utf8");
  const stylesStart = source.indexOf("const styles = [");
  const gamesStart = source.indexOf("const games = [");
  const gamesEnd = source.indexOf("const artTones", gamesStart);
  assert.ok(stylesStart >= 0 && gamesStart > stylesStart && gamesEnd > gamesStart);
  const styleBlock = source.slice(stylesStart, gamesStart);
  const gameBlock = source.slice(gamesStart, gamesEnd);
  const styleNames = [...styleBlock.matchAll(/\[\s*['"]([^'"]+)['"]\s*,\s*['"]#[\da-f]{3,8}/gi)].map(match => match[1]);
  const gameIds = [...gameBlock.matchAll(/\bid:\s*['"]([^'"]+)['"]/g)].map(match => match[1]);
  assert.equal(styleNames.length, 100);
  assert.equal(new Set(styleNames).size, 100);
  assert.equal(gameIds.length, 55);
  assert.equal(new Set(gameIds).size, 55);
});


test("Tower Stack overlap slicing keeps only the shared segment", () => {
  assert.deepEqual(calculateOverlap(100, 200, 250, 200), {
    start: 250, end: 300, size: 50, left: 0, right: 150
  });
  assert.equal(calculateOverlap(0, 100, 120, 40).size, 0);
});

test("Doodle Hop platform generator keeps jumps within reachable spacing", () => {
  const previous = { x: 220, y: 300, w: 130 };
  const platform = nextPlatformPosition(previous, () => 0.5, 640);
  assert.ok(platform.y < previous.y);
  assert.ok(previous.y - platform.y >= 68);
  assert.ok(previous.y - platform.y <= 104);
  assert.ok(platform.x >= 18);
  assert.ok(platform.x + platform.w <= 622);
  assert.ok(Math.abs(platform.x - previous.x) <= 128);
});

test("Gem Pop detects horizontal, vertical and intersecting match groups", () => {
  const board = [
    [0, 1, 0, 3, 4],
    [5, 1, 2, 0, 4],
    [3, 1, 0, 5, 0],
    [4, 4, 4, 3, 5],
    [2, 0, 1, 3, 5]
  ];
  const groups = findMatchGroups(board);
  assert.equal(groups.length, 2);
  assert.ok(groups.some(group => group.length === 3 && group.every(cell => cell.x === 1)));
  assert.ok(groups.some(group => group.length === 3 && group.every(cell => cell.y === 3)));
});

test("Gem Pop board generator starts without free matches and has a legal move", () => {
  const random = (() => {
    let seed = 12;
    return () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  })();
  const board = createStableBoard(8, 8, 6, random);
  assert.equal(findMatchGroups(board).length, 0);
  assert.equal(hasLegalMove(board), true);
  assert.equal(board.length, 8);
  assert.equal(board.every(row => row.length === 8), true);
});


function createMockCanvasContext() {
  const gradient = { addColorStop() {} };
  return new Proxy({}, {
    get(target, key) {
      if (key in target) return target[key];
      if (key === "createLinearGradient" || key === "createRadialGradient") return () => gradient;
      if (key === "measureText") return () => ({ width: 0 });
      return () => {};
    },
    set(target, key, value) {
      target[key] = value;
      return true;
    }
  });
}

test("Tower Stack factory updates, draws and accepts a drop action", () => {
  const ctx = createMockCanvasContext();
  let endCount = 0;
  const game = createTowerStack({ ctx, W: 640, H: 420, endGame() { endCount += 1; } });
  for (let frame = 0; frame < 250; frame += 1) game.update(16);
  game.draw();
  game.key({ key: " " });
  for (let frame = 0; frame < 10; frame += 1) game.update(16);
  game.draw();
  assert.ok(game.score > 0);
  assert.equal(endCount, 0);
});

test("Doodle Hop factory runs physics, camera-free rendering and touch steering", () => {
  const ctx = createMockCanvasContext();
  let endCount = 0;
  const game = createDoodleHop({ ctx, W: 640, H: 420, endGame() { endCount += 1; } });
  game.key({ key: "ArrowRight" });
  for (let frame = 0; frame < 75; frame += 1) game.update(16);
  game.draw();
  game.pointer(510, 210);
  game.move(545, 210);
  game.pointerUp();
  assert.equal(endCount, 0);
  assert.ok(game.score >= 0);
});

test("Gem Pop factory renders a board and accepts selection plus hint input", () => {
  const ctx = createMockCanvasContext();
  const game = createGemPop({ ctx, W: 640, H: 420 });
  game.draw();
  game.pointer(169, 88);
  game.pointerUp(169, 88);
  game.key({ key: "h" });
  for (let frame = 0; frame < 8; frame += 1) game.update(16);
  game.draw();
  assert.ok(game.score >= 0);
  assert.equal(game.ended, undefined);
});


test("classic arcade modules instantiate, update and draw independently", () => {
  const ctx = createMockCanvasContext();
  const factories = [
    createSnake, createPong, createBreakout, createFlappy,
    createInvaders, createAsteroids, createFrogger, createPacmaze, createGalaga
  ];
  for (const factory of factories) {
    const game = factory({ ctx, W: 640, H: 420, endGame() {} });
    assert.equal(typeof game.update, "function");
    assert.equal(typeof game.draw, "function");
    assert.equal(typeof game.getHud, "function");
    for (let frame = 0; frame < 3; frame += 1) game.update(16);
    game.draw();
    game.onDestroy?.();
  }
});


test("board and puzzle modules instantiate, update and draw independently", () => {
  const ctx = createMockCanvasContext();
  const factories = [
    create2048, createMines, createTicTacToe, createConnect4, createMemory,
    createSimon, createGomoku, createReversi, createSudoku, createWordGuess
  ];
  for (const factory of factories) {
    const game = factory({ ctx, W: 640, H: 420, endGame() {} });
    assert.equal(typeof game.update, "function");
    assert.equal(typeof game.draw, "function");
    assert.equal(typeof game.getHud, "function");
    for (let frame = 0; frame < 2; frame += 1) game.update(16);
    game.draw();
  }
});


test("2048, Minesweeper and board modules accept real player actions", () => {
  const ctx = createMockCanvasContext();
  const mines = createMines({ ctx, W: 640, H: 420 });
  const before = mines.getHud().right;
  mines.pointer(220, 220, 0);
  assert.notEqual(mines.getHud().right, before);

  const ttt = createTicTacToe({ ctx, W: 640, H: 420 });
  ttt.pointer(320, 170);
  assert.match(ttt.getHud().right, /CPU/);

  const memory = createMemory({ ctx, W: 640, H: 420 });
  memory.pointer(220, 170);
  memory.pointer(302, 170);
  assert.match(memory.getHud().right, /Moves:/);

  const sudoku = createSudoku({ ctx, W: 640, H: 420 });
  sudoku.pointer(310, 95);
  sudoku.key({ key: "4" });
  assert.ok(sudoku.score >= 0);

  const word = createWordGuess({ ctx, W: 640, H: 420 });
  word.key({ key: "A" });
  word.key({ key: "Enter" });
  word.draw();
});


test("arcade action modules instantiate, update and draw independently", () => {
  const ctx = createMockCanvasContext();
  const factories = [
    createTetris, createWhack, createMissileCommand, createLunarLander,
    createCentipede, createBomberGrid, createQbert, createBubbleShooter,
    createMarbleRun, createPinball, createKnifeHit
  ];
  for (const factory of factories) {
    const game = factory({ ctx, W: 640, H: 420, endGame() {} });
    assert.equal(typeof game.update, "function");
    assert.equal(typeof game.draw, "function");
    assert.equal(typeof game.getHud, "function");
    for (let frame = 0; frame < 2; frame += 1) game.update(16);
    game.draw();
    game.key?.({ key: " " });
  }
});


test("runner, sports, rhythm and remaining puzzle modules instantiate and draw", () => {
  const ctx = createMockCanvasContext();
  const factories = [
    createFruitSlice, createJetpackDash, createColorSwitch, createHelixDrop,
    createTrafficDash, createLaneRunner, createPlatformQuest, createMiniGolf,
    createPoolBreak, createSnakeArena, createAsteroidDodge, createRhythmTap,
    createBlockudoku, createColorLines
  ];
  for (const factory of factories) {
    const game = factory({ ctx, W: 640, H: 420, endGame() {} });
    assert.equal(typeof game.update, "function");
    assert.equal(typeof game.draw, "function");
    assert.equal(typeof game.getHud, "function");
    for (let frame = 0; frame < 2; frame += 1) game.update(16);
    game.draw();
    game.key?.({ key: " " });
    game.pointer?.(320, 210, 0);
  }
});


test("the remaining eight puzzle modules instantiate, update and draw", () => {
  const ctx = createMockCanvasContext();
  const factories = [
    createCheckers, createSolitaire, createMahjongPairs, createThrees,
    createLightsOut, createPegSolitaire, createWaterSort, createParkingJam
  ];
  for (const factory of factories) {
    const game = factory({ ctx, W: 640, H: 420, endGame() {} });
    assert.equal(typeof game.update, "function");
    assert.equal(typeof game.draw, "function");
    assert.equal(typeof game.getHud, "function");
    game.update(16);
    game.draw();
    game.key?.({ key: "ArrowRight" });
    game.pointer?.(320, 210, 0);
  }
});


test("all 55 game modules are imported, registered and included in offline cache", async () => {
  const gameDirs = await readdir(new URL("../src/games/", import.meta.url), { withFileTypes: true });
  const folders = gameDirs.filter(entry => entry.isDirectory() && entry.name !== "shared").map(entry => entry.name);
  const main = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  const serviceWorker = await readFile(new URL("../service-worker.js", import.meta.url), "utf8");
  const imports = [...main.matchAll(/from "\\.\\/games\\/([^/]+)\\/game\\.js"/g)].map(match => match[1]);
  const registryStart = main.indexOf("window.ArcadeyGamePacks");
  const registryEnd = main.indexOf("window.Arcadey =", registryStart);
  const registry = main.slice(registryStart, registryEnd);
  const registrations = [...registry.matchAll(/:\\s*environment => create[A-Za-z0-9_]+\\(environment\\)/g)];
  assert.equal(folders.length, 55);
  assert.equal(imports.length, 55);
  assert.equal(new Set(imports).size, 55);
  assert.equal(registrations.length, 55);
  for (const folder of folders) {
    assert.ok(imports.includes(folder), "Missing main.js import for " + folder);
    assert.ok(serviceWorker.includes("./src/games/" + folder + "/game.js"), "Missing offline cache entry for " + folder);
  }
});
