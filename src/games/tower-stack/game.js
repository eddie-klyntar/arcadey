import { clamp, lerp } from "../../core/math.js";

const BLOCK_HEIGHT = 28;
const BASE_WIDTH = 330;
const BASE_X = 155;
const PALETTES = [
  ["#53d8ca", "#168f9b", "#0b6477"],
  ["#ffd56d", "#e79b47", "#a94e52"],
  ["#c18aff", "#7d67dd", "#433b9b"],
  ["#7fd78a", "#36a66d", "#176d68"],
  ["#ff8b9b", "#e65b77", "#9d3f72"],
  ["#86baff", "#4d83d8", "#334a9f"]
];

export function calculateOverlap(aStart, aSize, bStart, bSize) {
  const start = Math.max(aStart, bStart);
  const end = Math.min(aStart + aSize, bStart + bSize);
  return { start, end, size: Math.max(0, end - start), left: Math.max(0, bStart - aStart), right: Math.max(0, aStart + aSize - (bStart + bSize)) };
}

function roundedPath(ctx, x, y, w, h, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
}

function drawBlock(ctx, block, palette, top = false) {
  const [light, mid, dark] = palette;
  const depth = 9;
  const x = block.x;
  const y = block.y;
  const w = block.w;
  const h = block.h;

  ctx.save();
  ctx.shadowColor = light + "55";
  ctx.shadowBlur = top ? 18 : 5;
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + depth, y - depth * 0.62);
  ctx.lineTo(x + w + depth, y - depth * 0.62);
  ctx.lineTo(x + w, y);
  ctx.closePath();
  ctx.fill();

  const front = ctx.createLinearGradient(x, y, x + w, y + h);
  front.addColorStop(0, light);
  front.addColorStop(0.52, mid);
  front.addColorStop(1, dark);
  ctx.fillStyle = front;
  roundedPath(ctx, x, y, w, h, Math.min(5, h / 4));
  ctx.fill();

  ctx.fillStyle = light + "cc";
  ctx.beginPath();
  ctx.moveTo(x + w, y);
  ctx.lineTo(x + w + depth, y - depth * 0.62);
  ctx.lineTo(x + w + depth, y + h - depth * 0.62);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgba(255,255,255,.25)";
  ctx.fillRect(x + 5, y + 3, Math.max(0, w - 10), 2);
  if (top) {
    ctx.strokeStyle = "rgba(255,255,255,.58)";
    ctx.lineWidth = 1.3;
    ctx.strokeRect(x + 1, y + 1, Math.max(0, w - 2), h - 2);
  }
  ctx.restore();
}

function drawCity(ctx, W, H, cameraY, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#101b39");
  sky.addColorStop(0.58, "#273b63");
  sky.addColorStop(1, "#f18b76");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  const sunY = 250 + Math.sin(time * 0.00015) * 5;
  const sun = ctx.createRadialGradient(W * 0.77, sunY, 8, W * 0.77, sunY, 125);
  sun.addColorStop(0, "rgba(255,220,170,.82)");
  sun.addColorStop(1, "rgba(255,190,160,0)");
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, W, H);

  for (let layer = 0; layer < 3; layer += 1) {
    const parallax = 0.12 + layer * 0.12;
    const baseY = 390 + layer * 20 + ((cameraY * parallax) % 46);
    const color = ["#26375a", "#1a2c4b", "#14213d"][layer];
    ctx.fillStyle = color;
    for (let i = 0; i < 13; i += 1) {
      const bw = 30 + ((i * 37 + layer * 19) % 49);
      const bh = 45 + ((i * 53 + layer * 17) % 125);
      const bx = i * 58 - ((cameraY * parallax * 0.16) % 58);
      ctx.fillRect(bx, baseY - bh, bw, bh);
      ctx.fillStyle = layer === 0 ? "rgba(255,214,158,.28)" : "rgba(130,190,232,.16)";
      for (let wy = baseY - bh + 10; wy < baseY - 5; wy += 16) {
        for (let wx = bx + 8; wx < bx + bw - 5; wx += 13) ctx.fillRect(wx, wy, 4, 6);
      }
      ctx.fillStyle = color;
    }
  }

  ctx.fillStyle = "rgba(255,255,255,.06)";
  for (let i = 0; i < 36; i += 1) {
    const x = (i * 97.31 + Math.sin(time * 0.0003 + i) * 11) % W;
    const y = (i * 53.17) % 210;
    ctx.beginPath();
    ctx.arc(x, y, 1 + (i % 3) * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function createTowerStack({ ctx, W = 640, H = 420, runtime, endGame = () => {}, beep = () => {} } = {}) {
  if (!ctx) throw new Error("Tower Stack needs a canvas context.");

  const camera = runtime && runtime.camera;
  const particles = runtime && runtime.particles;
  let blocks;
  let moving;
  let debris;
  let score;
  let streak;
  let speed;
  let direction;
  let phase;
  let drop;
  let time;
  let shake;
  let flash;
  let popup;
  let finished;
  let gameApi;

  function reset() {
    blocks = [{ x: BASE_X, y: H - 42, w: BASE_WIDTH, h: BLOCK_HEIGHT, palette: 0 }];
    moving = { x: -BASE_WIDTH - 24, y: H - 42 - BLOCK_HEIGHT, w: BASE_WIDTH, h: BLOCK_HEIGHT, direction: 1 };
    debris = [];
    score = 0;
    streak = 0;
    speed = 185;
    direction = 1;
    phase = "moving";
    drop = null;
    time = 0;
    shake = 0;
    flash = 0;
    popup = null;
    finished = false;
    camera && camera.reset({ x: W / 2, y: H / 2 });
  }

  function spawnMovingBlock() {
    const previous = blocks[blocks.length - 1];
    const level = blocks.length;
    speed = Math.min(520, 185 + level * 10.5 + Math.floor(level / 5) * 13);
    direction *= -1;
    const startX = direction > 0 ? -previous.w - 24 : W + 24;
    moving = { x: startX, y: previous.y - BLOCK_HEIGHT, w: previous.w, h: BLOCK_HEIGHT, direction, speed };
    phase = "moving";
  }

  function finishDrop() {
    if (!drop) return;
    const previous = blocks[blocks.length - 1];
    const perfect = drop.perfect;
    const paletteIndex = Math.floor(blocks.length / 7) % PALETTES.length;
    const block = { x: drop.x, y: previous.y - BLOCK_HEIGHT, w: drop.w, h: BLOCK_HEIGHT, palette: paletteIndex };
    blocks.push(block);
    if (perfect) {
      streak += 1;
      block.w = previous.w;
      block.x = previous.x;
      score += 2 + Math.min(8, streak);
      flash = 0.24;
      shake = Math.max(shake, 2.5);
      popup = { text: streak >= 3 ? "PERFECT x" + streak : "PERFECT!", x: W / 2, y: 145, life: 760, maxLife: 760, color: "#fff2a1" };
      particles && particles.burst(W / 2, 180, ["#fff2a1", "#ffffff", "#ffd56d", "#53d8ca"], 26, { speed: 170, lifeMin: 250, lifeMax: 620, gravity: 80, sizeMin: 1.8, sizeMax: 4.5 });
      beep(760 + Math.min(5, streak) * 70, 0.075, "triangle", 0.045);
    } else {
      streak = 0;
      score += Math.max(1, Math.floor(block.w / 34));
      beep(440, 0.045, "sine", 0.028);
    }
    drop = null;
    moving = null;
    if (gameApi) gameApi.score = score;
    if (blocks.length % 7 === 0) popup = { text: "HEIGHT " + (Math.floor(blocks.length / 7) + 1), x: W / 2, y: 115, life: 900, maxLife: 900, color: "#9cece4" };
    spawnMovingBlock();
  }

  function dropBlock() {
    if (phase !== "moving" || !moving || finished) return;
    const previous = blocks[blocks.length - 1];
    const overlap = calculateOverlap(previous.x, previous.w, moving.x, moving.w);
    if (overlap.size < 13) {
      finished = true;
      score = Math.max(score, blocks.length - 1);
      if (gameApi) gameApi.score = score;
      endGame("Tower collapsed!");
      return;
    }

    const loss = previous.w - overlap.size;
    const perfect = loss <= 5.5;
    let left = overlap.start;
    let width = overlap.size;
    if (perfect) {
      left = previous.x;
      width = previous.w;
    }

    if (!perfect && overlap.left > 3) {
      debris.push({ x: moving.x, y: moving.y, w: overlap.left, h: moving.h, vx: -110 - Math.random() * 95, vy: -35, rotation: 0, spin: -2 - Math.random() * 3, life: 1900 });
    }
    if (!perfect && overlap.right > 3) {
      debris.push({ x: overlap.end, y: moving.y, w: overlap.right, h: moving.h, vx: 105 + Math.random() * 95, vy: -35, rotation: 0, spin: 2 + Math.random() * 3, life: 1900 });
    }

    drop = { x: left, w: width, fromY: moving.y, toY: previous.y - BLOCK_HEIGHT, elapsed: 0, duration: 118, perfect };
    phase = "dropping";
    beep(300, 0.035, "triangle", 0.022);
  }

  function updateCamera(dt) {
    if (!camera) return;
    const top = blocks[blocks.length - 1];
    const desiredY = top.y + BLOCK_HEIGHT / 2 + 68;
    camera.follow({ x: W / 2, y: desiredY }, { smoothing: 9 });
    camera.update(dt);
  }

  function cameraYEstimate() {
    return camera ? camera.y : blocks[blocks.length - 1].y + 60;
  }

  function update(dt) {
    if (finished) return;
    time += dt;
    if (phase === "moving" && moving) {
      moving.x += moving.direction * moving.speed * dt / 1000;
      if (moving.direction > 0 && moving.x > W + moving.w + 20) moving.direction = -1;
      if (moving.direction < 0 && moving.x + moving.w < -20) moving.direction = 1;
    } else if (phase === "dropping" && drop) {
      drop.elapsed += dt;
      const t = clamp(drop.elapsed / drop.duration, 0, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      if (t >= 1) finishDrop();
      else drop.currentY = lerp(drop.fromY, drop.toY, ease);
    }

    for (let i = debris.length - 1; i >= 0; i -= 1) {
      const piece = debris[i];
      piece.vy += 640 * dt / 1000;
      piece.x += piece.vx * dt / 1000;
      piece.y += piece.vy * dt / 1000;
      piece.rotation += piece.spin * dt / 1000;
      piece.life -= dt;
      if (piece.life <= 0 || piece.y > cameraYEstimate() + H + 120) debris.splice(i, 1);
    }
    if (popup) {
      popup.y -= dt * 0.018;
      popup.life -= dt;
      if (popup.life <= 0) popup = null;
    }
    flash = Math.max(0, flash - dt / 1000);
    shake = Math.max(0, shake - dt / 1000 * 8);
    updateCamera(dt);
  }

  function draw() {
    const cameraY = camera ? camera.y : H / 2;
    ctx.save();
    if (shake > 0) ctx.translate((Math.random() * 2 - 1) * shake, (Math.random() * 2 - 1) * shake);
    drawCity(ctx, W, H, cameraY, time);
    ctx.save();
    if (camera) camera.apply(ctx);
    else ctx.translate(0, H / 2 - cameraY);

    ctx.fillStyle = "rgba(8,16,34,.72)";
    ctx.fillRect(-120, H + 12, W + 240, 240);

    blocks.forEach((block, index) => drawBlock(ctx, block, PALETTES[block.palette], index === blocks.length - 1));
    debris.forEach(piece => {
      ctx.save();
      ctx.translate(piece.x + piece.w / 2, piece.y + piece.h / 2);
      ctx.rotate(piece.rotation);
      const gradient = ctx.createLinearGradient(-piece.w / 2, 0, piece.w / 2, piece.h);
      gradient.addColorStop(0, "#ffe08a");
      gradient.addColorStop(1, "#c65b65");
      ctx.fillStyle = gradient;
      roundedPath(ctx, -piece.w / 2, -piece.h / 2, piece.w, piece.h, 3);
      ctx.fill();
      ctx.restore();
    });

    if (moving) drawBlock(ctx, moving, PALETTES[Math.floor(blocks.length / 7) % PALETTES.length], true);
    if (drop) {
      drawBlock(ctx, { x: drop.x, y: drop.currentY ?? drop.fromY, w: drop.w, h: BLOCK_HEIGHT }, PALETTES[Math.floor(blocks.length / 7) % PALETTES.length], true);
    }
    ctx.restore();

    if (popup) {
      ctx.save();
      ctx.globalAlpha = clamp(popup.life / popup.maxLife, 0, 1);
      ctx.textAlign = "center";
      ctx.font = "900 23px system-ui, sans-serif";
      ctx.shadowColor = popup.color;
      ctx.shadowBlur = 18;
      ctx.fillStyle = popup.color;
      ctx.fillText(popup.text, popup.x, popup.y);
      ctx.restore();
    }
    if (flash > 0) {
      ctx.fillStyle = "rgba(255,240,170," + Math.min(0.25, flash * 1.2) + ")";
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  reset();
  gameApi = {
    score,
    getHud: () => ({ left: "TAP / SPACE TO DROP · PERFECT STREAK " + streak, right: "<strong>Score:</strong> " + score + " · <strong>Floors:</strong> " + Math.max(0, blocks.length - 1) }),
    keydown(event) {
      if (event.key === " " || event.key === "ArrowDown" || event.key === "Enter") {
        event.preventDefault?.();
        dropBlock();
      }
    },
    pointer() { dropBlock(); },
    update,
    draw,
    onDestroy() {
      camera && camera.reset({ x: W / 2, y: H / 2 });
      particles && particles.clear();
    }
  };
  return gameApi;
}
