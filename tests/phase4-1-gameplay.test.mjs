import test from "node:test";
import assert from "node:assert/strict";

import { createPong } from "../src/games/pong/game.js";
import {
  buildZumaTrack,
  pointOnZumaTrack,
  findZumaMatch,
  resolveZumaMatch,
  normalizeZumaChain,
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
