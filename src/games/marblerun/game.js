import { clear, fillText, circle, clamp } from "../shared/canvas-kit.js";

const COLORS = ["#ef637a", "#5bbce7", "#efc55d", "#66c995", "#a77be0", "#ec8b61"];
const MARBLE_RADIUS = 13;
const MARBLE_SPACING = 25;

const CURVES = [
  [[0.035, 0.73], [0.20, 0.92], [0.28, 0.48], [0.17, 0.47]],
  [[0.17, 0.47], [0.03, 0.20], [0.33, 0.10], [0.45, 0.35]],
  [[0.45, 0.35], [0.68, 0.64], [0.70, 0.88], [0.76, 0.52]],
  [[0.76, 0.52], [0.84, 0.20], [0.88, 0.16], [0.97, 0.25]]
];

export function buildZumaTrack(width, height, samplesPerCurve = 64) {
  const points = [];
  let length = 0;
  for (const curve of CURVES) {
    const [p0, p1, p2, p3] = curve.map(([x, y]) => ({ x: x * width, y: y * height }));
    for (let step = points.length ? 1 : 0; step <= samplesPerCurve; step += 1) {
      const t = step / samplesPerCurve;
      const u = 1 - t;
      const point = {
        x: u ** 3 * p0.x + 3 * u ** 2 * t * p1.x + 3 * u * t ** 2 * p2.x + t ** 3 * p3.x,
        y: u ** 3 * p0.y + 3 * u ** 2 * t * p1.y + 3 * u * t ** 2 * p2.y + t ** 3 * p3.y
      };
      if (points.length) length += Math.hypot(point.x - points[points.length - 1].x, point.y - points[points.length - 1].y);
      points.push({ ...point, distance: length });
    }
  }
  return { points, length };
}

export function pointOnZumaTrack(track, distance) {
  const points = track.points;
  const target = clamp(distance, 0, track.length);
  let low = 0;
  let high = points.length - 1;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (points[mid].distance < target) low = mid + 1;
    else high = mid;
  }
  const next = points[low];
  const previous = points[Math.max(0, low - 1)];
  const span = next.distance - previous.distance || 1;
  const mix = clamp((target - previous.distance) / span, 0, 1);
  return { x: previous.x + (next.x - previous.x) * mix, y: previous.y + (next.y - previous.y) * mix };
}

export function findZumaMatch(colors, index) {
  if (index < 0 || index >= colors.length) return { start: index, end: index, count: 0 };
  const color = colors[index];
  let start = index;
  let end = index;
  while (start > 0 && colors[start - 1] === color) start -= 1;
  while (end < colors.length - 1 && colors[end + 1] === color) end += 1;
  return { start, end, count: end - start + 1, color };
}

export function resolveZumaMatch(colors, index) {
  const remaining = [...colors];
  const removed = [];
  let cursor = index;
  while (cursor >= 0 && cursor < remaining.length) {
    const match = findZumaMatch(remaining, cursor);
    if (match.count < 3) break;
    removed.push(...remaining.splice(match.start, match.count));
    cursor = Math.min(match.start, remaining.length - 1);
    if (!remaining.length) break;
    // Check the newly joined boundary so one insertion can trigger a chain reaction.
    if (cursor > 0 && remaining[cursor - 1] === remaining[cursor]) cursor -= 1;
  }
  return { remaining, removed, removedCount: removed.length };
}

export function normalizeZumaChain(chain, startIndex = 0, spacing = MARBLE_SPACING) {
  if (chain.length < 2) return chain;
  const start = clamp(startIndex, 0, chain.length - 1);
  for (let i = start + 1; i < chain.length; i += 1) {
    chain[i].distance = chain[i - 1].distance + spacing;
  }
  return chain;
}

/**
 * Insert a marble at a chain slot and push the complete trailing section forward.
 * No two adjacent marbles are allowed to overlap after the insertion.
 */
export function insertZumaMarble(chain, index, color, id, spacing = MARBLE_SPACING) {
  const next = chain.map(marble => ({ ...marble }));
  const insertIndex = clamp(index, 0, next.length);
  const distance = insertIndex < next.length
    ? next[insertIndex].distance
    : next.length ? next[next.length - 1].distance + spacing : 0;
  next.splice(insertIndex, 0, { distance, color, id });
  normalizeZumaChain(next, Math.max(0, insertIndex - 1), spacing);
  return { chain: next, index: insertIndex };
}

function distanceSquaredToSegment(point, start, end) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  const amount = lengthSquared
    ? clamp(((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared, 0, 1)
    : 0;
  const nearestX = start.x + dx * amount;
  const nearestY = start.y + dy * amount;
  return (point.x - nearestX) ** 2 + (point.y - nearestY) ** 2;
}

/** Return the nearest chain index crossed by a projectile during this update. */
export function findZumaProjectileHit(track, chain, from, to, hitRadius = MARBLE_RADIUS + 11 + 5) {
  let bestIndex = -1;
  let bestDistanceSquared = hitRadius * hitRadius;
  for (let index = 0; index < chain.length; index += 1) {
    const marblePoint = pointOnZumaTrack(track, chain[index].distance);
    const distanceSquared = distanceSquaredToSegment(marblePoint, from, to);
    if (distanceSquared <= bestDistanceSquared) {
      bestDistanceSquared = distanceSquared;
      bestIndex = index;
    }
  }
  return bestIndex < 0 ? null : { index: bestIndex, distanceSquared: bestDistanceSquared };
}

function randomColor() {
  return Math.floor(Math.random() * COLORS.length);
}

export function createMarbleRun({ ctx, W = 640, H = 420, runtime, beep = () => {}, endGame = () => {} } = {}) {
  const particles = runtime && runtime.particles;
  const track = buildZumaTrack(W, H);
  const launcher = { x: W / 2, y: H - 38 };
  let chain, shot, score, ended, current, next, aim, shots, chainSpeed, combo, lastShotResult, lastMatchCount;

  function reset() {
    chain = Array.from({ length: 15 }, (_, index) => ({
      distance: 28 + index * MARBLE_SPACING,
      color: randomColor(),
      id: index
    }));
    shot = null;
    score = 0;
    ended = false;
    current = randomColor();
    next = randomColor();
    aim = { x: W / 2, y: H * 0.45 };
    shots = 0;
    chainSpeed = 34;
    combo = 0;
    lastShotResult = null;
    lastMatchCount = 0;
  }

  function setAim(x, y) {
    const dx = x - launcher.x;
    const dy = y - launcher.y;
    const length = Math.hypot(dx, dy) || 1;
    // The launcher can only fire into the playfield, never backwards through itself.
    if (dy < -8) aim = { x: launcher.x + dx / length * 180, y: launcher.y + dy / length * 180 };
  }

  function shoot() {
    if (ended || shot) return;
    const dx = aim.x - launcher.x;
    const dy = aim.y - launcher.y;
    const length = Math.hypot(dx, dy) || 1;
    shot = {
      x: launcher.x,
      y: launcher.y,
      vx: dx / length * 470,
      vy: dy / length * 470,
      color: current
    };
    current = next;
    next = randomColor();
    shots += 1;
    beep(430, 0.035, "triangle", 0.022);
  }

  function insertMarble(index, color) {
    const inserted = insertZumaMarble(chain, index, color, 100000 + shots);
    chain = inserted.chain;

    let cursor = inserted.index;
    let removedTotal = 0;
    while (cursor >= 0 && cursor < chain.length) {
      const match = findZumaMatch(chain.map(marble => marble.color), cursor);
      if (match.count < 3) break;

      chain.splice(match.start, match.count);
      removedTotal += match.count;
      if (!chain.length) break;

      // Collapse the space left by the cleared group, then inspect the newly
      // connected boundary for a second match.
      normalizeZumaChain(chain, Math.max(0, match.start - 1));
      cursor = Math.min(match.start, chain.length - 1);
      if (cursor > 0 && chain[cursor - 1].color === chain[cursor].color) cursor -= 1;
    }

    lastMatchCount = removedTotal;
    if (removedTotal) {
      combo += 1;
      score += removedTotal * 25 * combo;
      particles && particles.burst(aim.x, aim.y, ["#fff3a6", "#ffffff", COLORS[color]], 12 + removedTotal * 2, {
        speed: 95, lifeMin: 130, lifeMax: 320, gravity: 40
      });
      beep(690 + Math.min(4, combo) * 65, 0.075, "triangle", 0.035);
      if (!chain.length) {
        score += 500;
        ended = true;
        endGame("Track cleared!");
      }
    } else {
      combo = 0;
    }
  }

  function collideShot(previousPosition) {
    if (!shot) return false;
    const hit = findZumaProjectileHit(track, chain, previousPosition, shot);
    if (!hit) return false;

    const color = shot.color;
    shot = null;
    lastShotResult = "hit";
    // The hit marble marks the insertion slot. The chain behind it is displaced
    // forward by a full marble spacing before match resolution.
    insertMarble(hit.index, color);
    return true;
  }

  function update(dt) {
    if (ended) return;
    const seconds = dt / 1000;
    for (const marble of chain) marble.distance += chainSpeed * seconds;

    if (chain.length && chain[chain.length - 1].distance >= track.length - MARBLE_RADIUS) {
      ended = true;
      endGame("The marbles reached the exit!");
      return;
    }

    if (shot) {
      const previousShotPosition = { x: shot.x, y: shot.y };
      shot.x += shot.vx * seconds;
      shot.y += shot.vy * seconds;
      if (collideShot(previousShotPosition)) return;
      if (shot.x < -MARBLE_RADIUS || shot.x > W + MARBLE_RADIUS || shot.y < -MARBLE_RADIUS || shot.y > H + MARBLE_RADIUS) {
        shot = null;
        lastShotResult = "miss";
      }
    }
  }

  function drawMarble(x, y, colorIndex, radius = MARBLE_RADIUS) {
    const color = COLORS[colorIndex];
    const gradient = ctx.createRadialGradient(x - radius * 0.35, y - radius * 0.4, 1, x, y, radius * 1.15);
    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(0.18, color);
    gradient.addColorStop(1, "#172033");
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    circle(ctx, x, y, radius, gradient, "rgba(255,255,255,.76)", 1.4);
    ctx.shadowBlur = 0;
    circle(ctx, x - radius * 0.34, y - radius * 0.42, radius * 0.22, "rgba(255,255,255,.68)");
    ctx.restore();
  }

  function drawTrack() {
    ctx.beginPath();
    track.points.forEach((point, index) => {
      if (!index) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#09101e";
    ctx.lineWidth = 39;
    ctx.stroke();
    ctx.strokeStyle = "#9a7046";
    ctx.lineWidth = 31;
    ctx.stroke();
    ctx.strokeStyle = "#d8b37a";
    ctx.lineWidth = 22;
    ctx.stroke();
    ctx.setLineDash([12, 13]);
    ctx.strokeStyle = "rgba(255,245,215,.48)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);
    const start = pointOnZumaTrack(track, 0);
    const finish = pointOnZumaTrack(track, track.length);
    circle(ctx, start.x, start.y, 19, "#26344b", "#d2dfef", 2);
    circle(ctx, finish.x, finish.y, 22, "#ed627b", "#ffe6b8", 3);
    fillText(ctx, "START", start.x, start.y - 27, 9, "#dce8f8");
    fillText(ctx, "EXIT", finish.x, finish.y - 31, 10, "#ffe8bd");
  }

  function draw() {
    clear(ctx, W, H, "#101a2d");
    const background = ctx.createLinearGradient(0, 0, W, H);
    background.addColorStop(0, "#172949");
    background.addColorStop(0.55, "#241e3f");
    background.addColorStop(1, "#121b30");
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 38; i += 1) {
      ctx.fillStyle = "rgba(255,255,255,.12)";
      ctx.fillRect((i * 83) % W, (i * 47) % H, 1.5, 1.5);
    }

    drawTrack();
    chain.forEach(marble => {
      const point = pointOnZumaTrack(track, marble.distance);
      drawMarble(point.x, point.y, marble.color);
    });

    // Aiming guide ends at the pointer, with a short dotted extension to show direction.
    ctx.save();
    ctx.setLineDash([6, 7]);
    ctx.strokeStyle = "rgba(230,242,255,.58)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(launcher.x, launcher.y);
    ctx.lineTo(aim.x, aim.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.save();
    ctx.shadowColor = "#77d9ff";
    ctx.shadowBlur = 16;
    circle(ctx, launcher.x, launcher.y, 26, "#405a82", "#c9e8ff", 3);
    circle(ctx, launcher.x, launcher.y, 19, "#203653", "#7eadd5", 2);
    ctx.restore();
    drawMarble(launcher.x, launcher.y - 4, current, 12);
    drawMarble(launcher.x + 42, launcher.y + 4, next, 8);
    if (shot) drawMarble(shot.x, shot.y, shot.color, 11);

    fillText(ctx, "ZUMA · MARBLE RUN", W / 2, 20, 15, "#f1f5ff");
    fillText(ctx, "SCORE " + score, W / 2, H - 9, 11, "#e8edff");
  }

  reset();
  return {
    get score() { return score; },
    getHud: () => ({
      left: "AIM WITH MOUSE / TOUCH · TAP OR SPACE TO SHOOT · MATCH 3+",
      right: "<strong>Score:</strong> " + score + " · <strong>Chain:</strong> " + chain.length + " · <strong>Combo:</strong> " + combo
    }),
    getState: () => ({
      chain: chain.map(marble => ({ ...marble })),
      shot: shot && { ...shot },
      score, ended, shots, combo, lastShotResult, lastMatchCount, trackLength: track.length,
      minimumSpacing: chain.length > 1
        ? Math.min(...chain.slice(1).map((marble, index) => marble.distance - chain[index].distance))
        : null
    }),
    pointer(x, y) { setAim(x, y); shoot(); },
    move(x, y) { setAim(x, y); },
    key(event) { if (event.key === " ") shoot(); },
    update,
    draw,
    onDestroy() { ended = true; }
  };
}
