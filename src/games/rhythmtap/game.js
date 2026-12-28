import { clear, fillText, roundedRect, circle } from "../shared/canvas-kit.js";

export const RHYTHM_BPM = 112;
export const RHYTHM_PATTERN = Object.freeze([
  0, -1, 1, -1, 2, -1, 3, -1,
  0, 1, -1, 2, -1, 3, 2, -1,
  1, -1, 0, 2, -1, 3, -1, 1,
  2, 0, -1, 3, 1, -1, 2, -1
]);

export function gradeRhythmTiming(deltaMs) {
  const delta = Math.abs(deltaMs);
  if (delta <= 42) return { label: "PERFECT", points: 300 };
  if (delta <= 88) return { label: "GREAT", points: 180 };
  if (delta <= 145) return { label: "GOOD", points: 90 };
  return { label: "MISS", points: 0 };
}

export function rhythmNoteTime(step, bpm = RHYTHM_BPM, leadInMs = 1700) {
  return leadInMs + step * (60000 / bpm / 2);
}

export function createRhythmTap({ ctx, W = 640, H = 420, beep = () => {}, endGame = () => {} } = {}) {
  const lanes = ["D", "F", "J", "K"];
  const colors = ["#59d4e8", "#ff78a9", "#ffd05c", "#8be0a3"];
  const centers = [120, 253, 386, 519].map(x => x * W / 640);
  const hitY = H - 88;
  const fallTime = 1700;
  const beatMs = 60000 / RHYTHM_BPM;
  const eighthMs = beatMs / 2;
  const noteSpeed = (hitY + 25) / fallTime;

  let notes, score, combo, maxCombo, misses, time, nextChartStep, nextBeat, ended, feedback, feedbackTimer, beatPulse, songStep;

  function reset() {
    notes = [];
    score = 0;
    combo = 0;
    maxCombo = 0;
    misses = 0;
    time = 0;
    nextChartStep = 0;
    nextBeat = 0;
    ended = false;
    feedback = "GET READY";
    feedbackTimer = 800;
    beatPulse = 0;
    songStep = 0;
  }

  function spawnChartNotes() {
    while (rhythmNoteTime(nextChartStep, RHYTHM_BPM, fallTime) - time <= fallTime) {
      const patternIndex = nextChartStep % RHYTHM_PATTERN.length;
      const lane = RHYTHM_PATTERN[patternIndex];
      if (lane >= 0) {
        const hitAt = rhythmNoteTime(nextChartStep, RHYTHM_BPM, fallTime);
        notes.push({ lane, hitAt, y: -25, hit: false, missed: false });
      }
      nextChartStep += 1;
    }
  }

  function miss(note = null) {
    if (note) note.missed = true;
    misses += 1;
    combo = 0;
    feedback = "MISS";
    feedbackTimer = 340;
    beep(145, 0.065, "sawtooth", 0.018);
    if (misses >= 12) {
      ended = true;
      endGame("Set ended!");
    }
  }

  function tap(lane) {
    if (ended || lane < 0 || lane >= 4) return;
    let closest = null;
    let closestDelta = Infinity;
    for (const note of notes) {
      if (note.lane !== lane || note.hit || note.missed) continue;
      const delta = time - note.hitAt;
      if (Math.abs(delta) < Math.abs(closestDelta)) {
        closest = note;
        closestDelta = delta;
      }
    }

    if (!closest || Math.abs(closestDelta) > 185) {
      miss();
      return;
    }

    const grade = gradeRhythmTiming(closestDelta);
    if (!grade.points) {
      miss(closest);
      return;
    }

    closest.hit = true;
    const comboBonus = Math.min(combo, 50) * 3;
    score += grade.points + comboBonus;
    combo += 1;
    maxCombo = Math.max(maxCombo, combo);
    feedback = grade.label;
    feedbackTimer = 420;
    beep([520, 620, 740, 880][lane], 0.055, "triangle", 0.025);
  }

  function update(dt) {
    if (ended) return;
    time += dt;
    feedbackTimer = Math.max(0, feedbackTimer - dt);
    beatPulse = Math.max(0, beatPulse - dt / beatMs * 2.2);

    while (nextBeat * beatMs <= time) {
      const beatNumber = nextBeat;
      beep(beatNumber % 4 === 0 ? 235 : 175, 0.025, "sine", beatNumber % 4 === 0 ? 0.008 : 0.004);
      beatPulse = 1;
      nextBeat += 1;
    }

    spawnChartNotes();
    for (const note of notes) {
      note.y = hitY + (time - note.hitAt) * noteSpeed;
      if (!note.hit && !note.missed && time - note.hitAt > 185) miss(note);
      if (ended) return;
    }
    notes = notes.filter(note => !note.hit && !note.missed && note.y < H + 25);
    songStep = Math.floor(time / (beatMs * 4));
  }

  function draw() {
    clear(ctx, W, H, "#0c1425");
    const background = ctx.createLinearGradient(0, 0, 0, H);
    background.addColorStop(0, "#111e37");
    background.addColorStop(1, "#080d19");
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, W, H);

    fillText(ctx, "RHYTHM TAP", W / 2, 20, 15, "#eff5ff", "center", 900);
    fillText(ctx, RHYTHM_BPM + " BPM  ·  4/4  ·  BAR " + (songStep + 1), W / 2, 40, 9, "#9db3d0");

    const laneW = 108 * W / 640;
    centers.forEach((center, index) => {
      const x = center - laneW / 2;
      roundedRect(ctx, x, 56, laneW, H - 105, 10);
      ctx.fillStyle = index % 2 ? "rgba(58,81,116,.35)" : "rgba(39,61,94,.42)";
      ctx.fill();
      ctx.strokeStyle = "rgba(190,215,245,.12)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = colors[index];
      ctx.globalAlpha = 0.16 + beatPulse * 0.16;
      roundedRect(ctx, x + 7, hitY - 5, laneW - 14, 10, 5);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = colors[index];
      ctx.globalAlpha = 0.78;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 6, hitY);
      ctx.lineTo(x + laneW - 6, hitY);
      ctx.stroke();
      ctx.globalAlpha = 1;
      fillText(ctx, lanes[index], center, H - 29, 18, "#ffffff", "center", 900);
    });

    notes.forEach(note => {
      const x = centers[note.lane];
      ctx.save();
      ctx.shadowColor = colors[note.lane];
      ctx.shadowBlur = 16;
      circle(ctx, x, note.y, 14, colors[note.lane], "rgba(255,255,255,.9)", 2);
      ctx.shadowBlur = 0;
      circle(ctx, x - 4, note.y - 5, 3.2, "rgba(255,255,255,.65)");
      ctx.restore();
    });

    fillText(ctx, "SCORE " + score + "   ·   COMBO " + combo + "   ·   MISSES " + misses, W / 2, H - 7, 10, "#d5e2f7");
    if (feedbackTimer > 0) {
      const color = feedback === "PERFECT" ? "#9ff5d0" : feedback === "MISS" ? "#ff8798" : "#e9efff";
      fillText(ctx, feedback, W / 2, 72, 12, color, "center", 900);
    }
  }

  reset();
  return {
    get score() { return score; },
    getHud: () => ({
      left: "HIT D · F · J · K ON THE BEAT · " + RHYTHM_BPM + " BPM",
      right: "<strong>Score:</strong> " + score + " · <strong>Combo:</strong> " + combo + " · <strong>Misses:</strong> " + misses
    }),
    getState: () => ({ time, score, combo, maxCombo, misses, ended, notes: notes.map(note => ({ ...note })), nextChartStep }),
    key(event) {
      const index = lanes.indexOf(String(event.key).toUpperCase());
      if (index >= 0) tap(index);
    },
    pointer(x) {
      const index = centers.reduce((best, center, i) => Math.abs(center - x) < Math.abs(centers[best] - x) ? i : best, 0);
      tap(index);
    },
    update,
    draw,
    onDestroy() { ended = true; }
  };
}
