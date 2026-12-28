import { createArcadeyEngine } from "./core/game-engine.js";
import { ARCADEY_RELEASE } from "./release.js";
import * as MathUtils from "./core/math.js";
import { createTowerStack } from "./games/tower-stack/game.js";
import { createDoodleHop } from "./games/doodle-hop/game.js";
import { createGemPop } from "./games/gem-pop/game.js";
import { createSnake } from "./games/snake/game.js";
import { createPong } from "./games/pong/game.js";
import { createBreakout } from "./games/breakout/game.js";
import { createFlappy } from "./games/flappy/game.js";
import { createInvaders } from "./games/invaders/game.js";
import { createAsteroids } from "./games/asteroids/game.js";
import { createFrogger } from "./games/frogger/game.js";
import { createPacmaze } from "./games/pacmaze/game.js";
import { createGalaga } from "./games/galaga/game.js";
import { create2048 } from "./games/2048/game.js";
import { createMines } from "./games/mines/game.js";
import { createTicTacToe } from "./games/tictactoe/game.js";
import { createConnect4 } from "./games/connect4/game.js";
import { createMemory } from "./games/memory/game.js";
import { createSimon } from "./games/simon/game.js";
import { createGomoku } from "./games/gomoku/game.js";
import { createReversi } from "./games/reversi/game.js";
import { createSudoku } from "./games/sudoku/game.js";
import { createWordGuess } from "./games/wordguess/game.js";
import { createTetris } from "./games/tetris/game.js";
import { createWhack } from "./games/whack/game.js";
import { createMissileCommand } from "./games/missilecommand/game.js";
import { createLunarLander } from "./games/lunarlander/game.js";
import { createCentipede } from "./games/centipede/game.js";
import { createBomberGrid } from "./games/bombergrid/game.js";
import { createQbert } from "./games/qbert/game.js";
import { createBubbleShooter } from "./games/bubbleshooter/game.js";
import { createMarbleRun } from "./games/marblerun/game.js";
import { createPinball } from "./games/pinball/game.js";
import { createKnifeHit } from "./games/knifehit/game.js";
import { createFruitSlice } from "./games/fruitslice/game.js";
import { createJetpackDash } from "./games/jetpackdash/game.js";
import { createColorSwitch } from "./games/colorswitch/game.js";
import { createHelixDrop } from "./games/helixdrop/game.js";
import { createTrafficDash } from "./games/trafficdash/game.js";
import { createLaneRunner } from "./games/lanerunner/game.js";
import { createPlatformQuest } from "./games/platformquest/game.js";
import { createMiniGolf } from "./games/minigolf/game.js";
import { createPoolBreak } from "./games/poolbreak/game.js";
import { createSnakeArena } from "./games/snakearena/game.js";
import { createAsteroidDodge } from "./games/asteroiddodge/game.js";
import { createRhythmTap } from "./games/rhythmtap/game.js";
import { createBlockudoku } from "./games/blockudoku/game.js";
import { createColorLines } from "./games/colorlines/game.js";
import { createCheckers } from "./games/checkers/game.js";
import { createSolitaire } from "./games/solitaire/game.js";
import { createMahjongPairs } from "./games/mahjongpairs/game.js";
import { createThrees } from "./games/threes/game.js";
import { createLightsOut } from "./games/lightsout/game.js";
import { createPegSolitaire } from "./games/pegsolitaire/game.js";
import { createWaterSort } from "./games/watersort/game.js";
import { createParkingJam } from "./games/parkingjam/game.js";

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
  version: ARCADEY_RELEASE.version,
  phase: ARCADEY_RELEASE.phase
});

window.ArcadeyRuntime = runtime;
window.ArcadeyRelease = ARCADEY_RELEASE;
window.ArcadeyGamePacks = Object.freeze({
  towerstack: environment => createTowerStack(environment),
  doodlehop: environment => createDoodleHop(environment),
  match3: environment => createGemPop(environment),
  snake: environment => createSnake(environment),
  pong: environment => createPong(environment),
  breakout: environment => createBreakout(environment),
  flappy: environment => createFlappy(environment),
  invaders: environment => createInvaders(environment),
  asteroids: environment => createAsteroids(environment),
  frogger: environment => createFrogger(environment),
  pacmaze: environment => createPacmaze(environment),
  galaga: environment => createGalaga(environment),
  "2048": environment => create2048(environment),
  mines: environment => createMines(environment),
  tictactoe: environment => createTicTacToe(environment),
  connect4: environment => createConnect4(environment),
  memory: environment => createMemory(environment),
  simon: environment => createSimon(environment),
  gomoku: environment => createGomoku(environment),
  reversi: environment => createReversi(environment),
  sudoku: environment => createSudoku(environment),
  wordguess: environment => createWordGuess(environment),
  tetris: environment => createTetris(environment),
  whack: environment => createWhack(environment),
  missilecommand: environment => createMissileCommand(environment),
  lunarlander: environment => createLunarLander(environment),
  centipede: environment => createCentipede(environment),
  bombergrid: environment => createBomberGrid(environment),
  qbert: environment => createQbert(environment),
  bubbleshooter: environment => createBubbleShooter(environment),
  marblerun: environment => createMarbleRun(environment),
  pinball: environment => createPinball(environment),
  knifehit: environment => createKnifeHit(environment),
  fruitslice: environment => createFruitSlice(environment),
  jetpackdash: environment => createJetpackDash(environment),
  colorswitch: environment => createColorSwitch(environment),
  helixdrop: environment => createHelixDrop(environment),
  trafficdash: environment => createTrafficDash(environment),
  lanerunner: environment => createLaneRunner(environment),
  platformquest: environment => createPlatformQuest(environment),
  minigolf: environment => createMiniGolf(environment),
  poolbreak: environment => createPoolBreak(environment),
  snakearena: environment => createSnakeArena(environment),
  asteroiddodge: environment => createAsteroidDodge(environment),
  rhythmtap: environment => createRhythmTap(environment),
  blockudoku: environment => createBlockudoku(environment),
  colorlines: environment => createColorLines(environment),
  checkers: environment => createCheckers(environment),
  solitaire: environment => createSolitaire(environment),
  mahjongpairs: environment => createMahjongPairs(environment),
  threes: environment => createThrees(environment),
  lightsout: environment => createLightsOut(environment),
  pegsolitaire: environment => createPegSolitaire(environment),
  watersort: environment => createWaterSort(environment),
  parkingjam: environment => createParkingJam(environment)
});
window.Arcadey = Object.freeze({
  version: runtime.version,
  phase: runtime.phase,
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
