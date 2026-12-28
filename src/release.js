/**
 * Arcadey release metadata.
 * App releases and individual game releases are versioned independently.
 * v1.0.0 is the Phase Three functional baseline; a game's v1.1.0 denotes
 * a Phase 4.1 gameplay/mechanics revision, not its final art overhaul.
 */
export const ARCADEY_RELEASE = Object.freeze({
  name: "Arcadey",
  version: "2.3.0",
  phase: 3,
  phaseLabel: "Phase Three",
  status: "Phase Three production baseline"
});

export const GAME_IDS = Object.freeze([
  "snake",
  "pong",
  "breakout",
  "tetris",
  "2048",
  "mines",
  "tictactoe",
  "connect4",
  "memory",
  "simon",
  "whack",
  "flappy",
  "invaders",
  "asteroids",
  "frogger",
  "pacmaze",
  "galaga",
  "missilecommand",
  "lunarlander",
  "centipede",
  "bombergrid",
  "qbert",
  "bubbleshooter",
  "marblerun",
  "pinball",
  "towerstack",
  "knifehit",
  "fruitslice",
  "doodlehop",
  "jetpackdash",
  "colorswitch",
  "helixdrop",
  "trafficdash",
  "lanerunner",
  "platformquest",
  "minigolf",
  "poolbreak",
  "gomoku",
  "reversi",
  "checkers",
  "solitaire",
  "sudoku",
  "wordguess",
  "mahjongpairs",
  "threes",
  "blockudoku",
  "match3",
  "watersort",
  "parkingjam",
  "lightsout",
  "pegsolitaire",
  "snakearena",
  "colorlines",
  "asteroiddodge",
  "rhythmtap"
]);

export const PHASE_FOUR_ONE_GAMES = Object.freeze([
  "pong",
  "marblerun",
  "pinball",
  "wordguess",
  "rhythmtap"
]);

const phaseFourOne = new Set(PHASE_FOUR_ONE_GAMES);

const GAME_VERSION_OVERRIDES = Object.freeze({
  pong: "1.1.1",
  marblerun: "1.1.1"
});

export const GAME_VERSIONS = Object.freeze(Object.fromEntries(
  GAME_IDS.map(id => [id, Object.freeze(phaseFourOne.has(id)
    ? {
        version: GAME_VERSION_OVERRIDES[id] || "1.1.0",
        phase: "4.1",
        phaseLabel: "Phase Four · Gameplay & Mechanics",
        status: GAME_VERSION_OVERRIDES[id] ? "collision-and-insertion-hotfix" : "gameplay-refined"
      }
    : {
        version: "1.0.0",
        phase: 3,
        phaseLabel: "Phase Three",
        status: "functional-baseline"
      }
  )])
));
