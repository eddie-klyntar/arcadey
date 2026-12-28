import test from "node:test";
import assert from "node:assert/strict";

import { createPong, resolvePongPaddleHit } from "../src/games/pong/game.js";
import {
  buildZumaTrack,
  pointOnZumaTrack,
  findZumaMatch,
  resolveZumaMatch,
  normalizeZumaChain,
  insertZumaMarble,
  findZumaProjectileHit,
  createMarbleRun
} from "../src/games/marblerun/game.js";
import {
  WORD_GUESS_VALID_WORDS,
  evaluateWordGuess,
  createWordGuess
} from "../src/games/wordguess/game.js";
import {
  RHYTHM_BPM,
  RHYTHM_PATTERN,
  rhythmNoteTime,
  gradeRhythmTiming,
  createRhythmTap
} from "../src/games/rhythmtap/game.js";
import { createPinball } from "../src/games/pinball/game.js";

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

test("Pong swept collision rebounds the ball away from both paddles at high speed", () => {
  const playerBall = { x: 12, y: 210, vx: -3200, vy: 0, r: 9 };
  const playerHit = resolvePongPaddleHit(
    playerBall,
    { x: 30, y: 160, width: 17, height: 100 },
    { x: 100, y: 210 },
    1
  );
  assert.equal(playerHit, true);
  assert.ok(playerBall.vx > 0, "player paddle must send the ball back to the right");
  assert.equal(playerBall.x, 56);

  const cpuBall = { x: 638, y: 210, vx: 3200, vy: 0, r: 9 };
  const cpuHit = resolvePongPaddleHit(
    cpuBall,
    { x: 593, y: 160, width: 17, height: 100 },
    { x: 540, y: 210 },
    -1
  );
  assert.equal(cpuHit, true);
  assert.ok(cpuBall.vx < 0, "CPU paddle must send the ball back to the left");
  assert.equal(cpuBall.x, 584);

  const missBall = { x: 12, y: 80, vx: -3200, vy: 0, r: 9 };
  assert.equal(resolvePongPaddleHit(
    missBall,
    { x: 30, y: 160, width: 17, height: 100 },
    { x: 100, y: 80 },
    1
  ), false);
});

test("Pong exposes visible paddles and both keyboard and pointer movement", () => {
  const game = createPong({ ctx: createMockCanvasContext(), W: 640, H: 420 });
  const initial = game.getState();
  assert.ok(initial.paddleW >= 16);
  assert.ok(initial.paddleH >= 96);
  game.key({ key: "ArrowUp" });
  assert.ok(game.getState().playerY < initial.playerY);
  game.pointer(300, 90);
  assert.ok(game.getState().playerY < initial.playerY);
  game.update(700);
  game.draw();
});

test("Zuma track is a real curved path with stable distance lookup", () => {
  const track = buildZumaTrack(640, 420);
  assert.ok(track.points.length > 200);
  assert.ok(track.length > 600);
  for (let index = 1; index < track.points.length; index += 1) {
    assert.ok(track.points[index].distance >= track.points[index - 1].distance);
  }
  const start = pointOnZumaTrack(track, 0);
  const end = pointOnZumaTrack(track, track.length);
  assert.ok(start.x < 100);
  assert.ok(end.x > 550);
});

test("Zuma insertion logic removes groups and resolves joined chain reactions", () => {
  const colors = ["red", "blue", "blue", "blue", "red", "red"];
  assert.deepEqual(findZumaMatch(colors, 2), { start: 1, end: 3, count: 3, color: "blue" });
  const resolved = resolveZumaMatch(colors, 2);
  assert.deepEqual(resolved.removed, ["blue", "blue", "blue", "red", "red", "red"]);
  assert.deepEqual(resolved.remaining, []);
  assert.equal(resolved.removedCount, 6);
});

test("Zuma chain compresses removed gaps and keeps uniform spacing", () => {
  const chain = [
    { distance: 10 }, { distance: 35 }, { distance: 110 }, { distance: 135 }
  ];
  normalizeZumaChain(chain);
  assert.deepEqual(chain.map(marble => marble.distance), [10, 35, 60, 85]);
});

test("Zuma insertion pushes the target and trailing chain without overlapping marbles", () => {
  const original = [
    { distance: 10, color: 0, id: 0 },
    { distance: 35, color: 1, id: 1 },
    { distance: 60, color: 2, id: 2 },
    { distance: 85, color: 3, id: 3 }
  ];
  const inserted = insertZumaMarble(original, 2, 4, 99);
  assert.deepEqual(inserted.chain.map(marble => marble.distance), [10, 35, 60, 85, 110]);
  assert.deepEqual(inserted.chain.map(marble => marble.color), [0, 1, 4, 2, 3]);
  assert.equal(inserted.index, 2);
  for (let i = 1; i < inserted.chain.length; i += 1) {
    assert.ok(inserted.chain[i].distance - inserted.chain[i - 1].distance >= 25);
  }
});

test("Zuma projectile collision detects the swept path, not just the final point", () => {
  const track = buildZumaTrack(640, 420);
  const targetDistance = 210;
  const chain = [{ distance: targetDistance, color: 2, id: 7 }];
  const from = pointOnZumaTrack(track, targetDistance - 45);
  const to = pointOnZumaTrack(track, targetDistance + 45);
  const hit = findZumaProjectileHit(track, chain, from, to);
  assert.equal(hit?.index, 0);
});

test("Marble Run creates a moving chain and accepts an aimed shot", () => {
  const game = createMarbleRun({ ctx: createMockCanvasContext(), W: 640, H: 420 });
  const before = game.getState();
  assert.equal(before.chain.length, 15);
  assert.ok(before.trackLength > 600);
  game.move(320, 110);
  game.pointer(320, 110);
  assert.equal(game.getState().shots, 1);
  assert.ok(game.getState().shot);
  game.update(16);
  game.draw();
});

test("Marble Run projectile reaches a moving chain marble and records an actual hit", () => {
  const game = createMarbleRun({ ctx: createMockCanvasContext(), W: 640, H: 420 });
  const before = game.getState();
  const track = buildZumaTrack(640, 420);
  const target = pointOnZumaTrack(track, before.chain[6].distance);
  game.move(target.x, target.y);
  game.pointer(target.x, target.y);
  for (let frame = 0; frame < 100 && !game.getState().lastShotResult; frame += 1) {
    game.update(1000 / 60);
  }
  assert.equal(game.getState().lastShotResult, "hit", "a shot aimed at the chain must collide before leaving the playfield");
  const after = game.getState();
  assert.ok(
    after.chain.length === 16 || after.lastMatchCount >= 3,
    "the hit must either insert one marble or clear a valid matching group"
  );
  assert.equal(after.chain.length, 16 - after.lastMatchCount);
  assert.ok(after.minimumSpacing === null || after.minimumSpacing >= 24.99, `minimum spacing ${after.minimumSpacing}; distances: ${after.chain.map(marble => marble.distance).join(",")}`);
});

test("Word Guess rejects non-letters and words outside its accepted dictionary", () => {
  const game = createWordGuess({ ctx: createMockCanvasContext(), W: 640, H: 420 });
  game.key({ key: "1" });
  game.key({ key: "!" });
  assert.equal(game.getState().guess, "");
  for (const letter of "ZZZZZ") game.key({ key: letter });
  assert.equal(game.getState().guess, "ZZZZZ");
  game.key({ key: "Enter" });
  assert.equal(game.getState().tries, 0);
  assert.equal(game.getState().guess, "ZZZZZ");
  assert.match(game.getState().message, /word list/i);
  assert.ok([...WORD_GUESS_VALID_WORDS].every(word => /^[A-Z]{5}$/.test(word)));
  game.draw();
});

test("Word Guess applies duplicate-letter feedback with correct counts", () => {
  assert.deepEqual(
    evaluateWordGuess("APPLE", "ALLEY"),
    ["correct", "present", "absent", "present", "absent"]
  );
});

test("Rhythm Tap uses a fixed tempo, a non-random chart and timing grades", () => {
  assert.equal(RHYTHM_BPM, 112);
  assert.equal(RHYTHM_PATTERN.length, 32);
  assert.ok(RHYTHM_PATTERN.some(lane => lane === -1));
  assert.ok(Math.abs((rhythmNoteTime(2) - rhythmNoteTime(0)) - 60000 / RHYTHM_BPM) < 1e-9);
  assert.equal(gradeRhythmTiming(0).label, "PERFECT");
  assert.equal(gradeRhythmTiming(65).label, "GREAT");
  assert.equal(gradeRhythmTiming(120).label, "GOOD");
  assert.equal(gradeRhythmTiming(200).label, "MISS");

  const game = createRhythmTap({ ctx: createMockCanvasContext(), W: 640, H: 420 });
  game.update(16);
  const first = game.getState().notes.find(note => note.lane === 0);
  assert.ok(first);
  game.update(first.hitAt - game.getState().time);
  game.key({ key: "D" });
  assert.equal(game.getState().score, 300);
  assert.equal(game.getState().combo, 1);
  game.draw();
});

test("Pinball waits for an explicit launch and responds to flipper controls", () => {
  const game = createPinball({ ctx: createMockCanvasContext(), W: 640, H: 420 });
  const parked = game.getState();
  assert.equal(parked.ball.active, false);
  game.update(900);
  assert.equal(game.getState().ball.y, parked.ball.y);
  game.key({ key: " " });
  assert.equal(game.getState().ball.active, true);
  game.key({ key: "ArrowLeft" });
  game.update(16);
  assert.equal(game.getState().leftPressed, true);
  game.draw();
});
