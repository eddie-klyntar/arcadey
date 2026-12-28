/**
 * Arcadey release metadata.
 * Keep the app release and per-game baseline versions in one place.
 * Game v1.0.0 identifies the first independent module baseline; it does not
 * imply the Phase Four art/animation overhaul is complete.
 */
export const ARCADEY_RELEASE = Object.freeze({
  name: "Arcadey",
  version: "2.3.0",
  phase: 3,
  phaseLabel: "Phase Three",
  status: "Functional gameplay baseline"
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

export const GAME_VERSIONS = Object.freeze(Object.fromEntries(
  GAME_IDS.map(id => [id, Object.freeze({
    version: "1.0.0",
    phase: ARCADEY_RELEASE.phase,
    phaseLabel: ARCADEY_RELEASE.phaseLabel,
    status: "functional-baseline"
  })])
));
