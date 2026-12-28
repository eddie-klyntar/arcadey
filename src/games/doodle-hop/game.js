import { clamp, lerp, randomRange } from "../../core/math.js";

const PLATFORM_GAP_MIN = 68;
const PLATFORM_GAP_MAX = 104;

export function nextPlatformPosition(previous, random = Math.random, width = 640) {
  const gap = Math.floor(randomRange(PLATFORM_GAP_MIN, PLATFORM_GAP_MAX + 1, random));
  const platformWidth = Math.floor(randomRange(92, 142, random));
  const maxDelta = 128;
  const direction = random() < 0.5 ? -1 : 1;
  const x = clamp(previous.x + direction * randomRange(35, maxDelta, random), 18, width - platformWidth - 18);
  return { x, y: previous.y - gap, w: platformWidth, type: "normal" };
}

function rounded(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawCloud(ctx, x, y, scale, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "#f4fbff";
  ctx.beginPath();
  ctx.ellipse(x, y, 35 * scale, 12 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 15 * scale, y - 5 * scale, 16 * scale, 14 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 3 * scale, y - 10 * scale, 20 * scale, 18 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 22 * scale, y - 4 * scale, 17 * scale, 13 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBackdrop(ctx, W, H, cameraY, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, H);
  gradient.addColorStop(0, "#75c9e8");
  gradient.addColorStop(0.52, "#b8e4ed");
  gradient.addColorStop(1, "#f4dfa9");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  const sunGlow = ctx.createRadialGradient(W * 0.78, 70, 5, W * 0.78, 70, 115);
  sunGlow.addColorStop(0, "rgba(255,244,190,.9)");
  sunGlow.addColorStop(1, "rgba(255,244,190,0)");
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 6; i += 1) {
    const x = (i * 139 + 35) % (W + 80) - 25;
    const y = ((i * 111 + cameraY * (0.12 + (i % 3) * 0.035)) % (H + 80)) - 40;
    drawCloud(ctx, x, y, 0.45 + (i % 3) * 0.18, 0.22 + (i % 2) * 0.08);
  }

  ctx.fillStyle = "rgba(255,255,255,.32)";
  for (let i = 0; i < 24; i += 1) {
    const x = (i * 97.7 + Math.sin(time * 0.0007 + i) * 10) % W;
    const y = (i * 63.1 + (cameraY * 0.22) % H) % H;
    ctx.beginPath();
    ctx.arc(x, y, 1 + (i % 3) * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPlatform(ctx, platform, time) {
  const { x, y, w, type } = platform;
  ctx.save();
  ctx.translate(x, y);
  if (type === "moving") {
    ctx.shadowColor = "rgba(66,145,215,.35)";
    ctx.shadowBlur = 12;
    const g = ctx.createLinearGradient(0, -8, 0, 13);
    g.addColorStop(0, "#b1edff");
    g.addColorStop(1, "#428acb");
    ctx.fillStyle = g;
  } else if (type === "spring") {
    ctx.shadowColor = "rgba(255,182,68,.4)";
    ctx.shadowBlur = 13;
    ctx.fillStyle = "#f7ba56";
  } else if (type === "break") {
    ctx.fillStyle = "#bd9b77";
  } else {
    ctx.fillStyle = "#65bb77";
  }
  rounded(ctx, 0, 0, w, 12, 6);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "rgba(255,255,255,.42)";
  rounded(ctx, 5, 2, Math.max(12, w - 10), 3, 2);
  ctx.fill();
  if (type === "spring") {
    ctx.strokeStyle = "#e28b35";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(w * 0.5, 0);
    ctx.lineTo(w * 0.5 - 5, -8);
    ctx.lineTo(w * 0.5 + 5, -14);
    ctx.lineTo(w * 0.5 - 5, -20);
    ctx.lineTo(w * 0.5 + 5, -26);
    ctx.stroke();
  }
  if (type === "break") {
    ctx.strokeStyle = "rgba(85,53,35,.55)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.45, 2);
    ctx.lineTo(w * 0.55, 6);
    ctx.lineTo(w * 0.49, 10);
    ctx.stroke();
  }
  if (type === "moving") {
    ctx.fillStyle = "rgba(255,255,255,.72)";
    ctx.beginPath();
    ctx.arc(w * 0.2 + Math.sin(time * 0.003) * 2, 6, 2, 0, Math.PI * 2);
    ctx.arc(w * 0.8 - Math.sin(time * 0.003) * 2, 6, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCoin(ctx, coin, time) {
  const pulse = 0.82 + Math.sin(time * 0.008 + coin.phase) * 0.13;
  ctx.save();
  ctx.translate(coin.x, coin.y);
  ctx.scale(pulse, 1);
  ctx.shadowColor = "#ffcf57";
  ctx.shadowBlur = 14;
  const gradient = ctx.createLinearGradient(-9, -11, 9, 11);
  gradient.addColorStop(0, "#fff3a7");
  gradient.addColorStop(0.45, "#ffcb4d");
  gradient.addColorStop(1, "#e99129");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#fff4b7";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = "#9c621d";
  ctx.font = "bold 11px system-ui";
  ctx.textAlign = "center";
  ctx.fillText("$", 0, 4);
  ctx.restore();
}

function drawHero(ctx, player, time) {
  const bounce = Math.sin(time * 0.018) * 1.6;
  ctx.save();
  ctx.translate(player.x, player.y + bounce);
  ctx.rotate(clamp(player.vx / 1000, -0.22, 0.22));
  ctx.scale(player.squashX || 1, player.squashY || 1);

  ctx.fillStyle = "rgba(38,76,91,.2)";
  ctx.beginPath();
  ctx.ellipse(0, 22, 19, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#35546d";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-8, 9);
  ctx.lineTo(-12, 19);
  ctx.moveTo(8, 9);
  ctx.lineTo(13, 18);
  ctx.stroke();

  ctx.fillStyle = "#f46b72";
  ctx.beginPath();
  ctx.ellipse(-13, 20, 7, 4, -0.2, 0, Math.PI * 2);
  ctx.ellipse(14, 19, 7, 4, 0.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#d8a76c";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-15, -1);
  ctx.quadraticCurveTo(-27, -10 - Math.sin(time * 0.014) * 4, -25, -19);
  ctx.moveTo(15, -1);
  ctx.quadraticCurveTo(26, -10 + Math.sin(time * 0.014) * 4, 24, -18);
  ctx.stroke();

  const body = ctx.createLinearGradient(-18, -23, 18, 18);
  body.addColorStop(0, "#d9ffbd");
  body.addColorStop(0.5, "#a9e27f");
  body.addColorStop(1, "#5ab36e");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, -2, 19, 23, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#488d61";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.ellipse(-7, -9, 5.2, 7, 0, 0, Math.PI * 2);
  ctx.ellipse(7, -9, 5.2, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#233e54";
  ctx.beginPath();
  ctx.arc(-6, -8, 2.1, 0, Math.PI * 2);
  ctx.arc(8, -8, 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#477b55";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 1, 5, 0.15, Math.PI - 0.15);
  ctx.stroke();
  ctx.fillStyle = "rgba(255,120,125,.52)";
  ctx.beginPath();
  ctx.arc(-13, 1, 3.2, 0, Math.PI * 2);
  ctx.arc(13, 1, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function createDoodleHop({ ctx, W = 640, H = 420, runtime, endGame = () => {}, beep = () => {} } = {}) {
  if (!ctx) throw new Error("Doodle Hop needs a canvas context.");

  const camera = runtime && runtime.camera;
  const input = runtime && runtime.input;
  const particles = runtime && runtime.particles;
  let player;
  let platforms;
  let coins;
  let enemies;
  let score;
  let coinScore;
  let startY;
  let highestY;
  let time;
  let touchTarget;
  let gameOver;
  let levelPulse;
  let lastPlatformY;
  let lastSafePlatform;
  let gameApi;
  let tapSteer = 0;
  let tapSteerTimer = 0;

  function reset() {
    player = { x: W / 2, y: H - 78, vx: 0, vy: -505, width: 30, height: 38, squashX: 1, squashY: 1, facing: 1 };
    startY = player.y;
    highestY = player.y;
    score = 0;
    coinScore = 0;
    time = 0;
    touchTarget = null;
    tapSteer = 0;
    tapSteerTimer = 0;
    gameOver = false;
    levelPulse = 0;
    platforms = [
      { x: 225, y: H - 42, w: 190, type: "normal", direction: 1, speed: 0 },
      { x: 265, y: H - 120, w: 132, type: "normal", direction: 1, speed: 0 },
      { x: 350, y: H - 202, w: 120, type: "moving", direction: 1, speed: 32, phase: 0.4 },
      { x: 225, y: H - 286, w: 130, type: "spring", direction: -1, speed: 0 }
    ];
    coins = [{ x: 320, y: H - 165, phase: 0 }, { x: 420, y: H - 250, phase: 1.4 }];
    enemies = [];
    lastPlatformY = platforms[platforms.length - 1].y;
    lastSafePlatform = platforms[0].y;
    camera && camera.reset({ x: W / 2, y: H / 2 });
  }

  function spawnAbove() {
    while (lastPlatformY > cameraY() - H * 1.25) {
      const previous = platforms[platforms.length - 1];
      const platform = nextPlatformPosition(previous);
      const roll = Math.random();
      if (roll < 0.075) platform.type = "spring";
      else if (roll < 0.17) platform.type = "break";
      else if (roll < 0.31) {
        platform.type = "moving";
        platform.direction = Math.random() < 0.5 ? -1 : 1;
        platform.speed = randomRange(28, 62);
        platform.phase = Math.random() * Math.PI * 2;
      } else {
        platform.direction = 1;
        platform.speed = 0;
      }
      platforms.push(platform);
      lastPlatformY = platform.y;
      if (Math.random() < 0.3) coins.push({ x: clamp(platform.x + platform.w * randomRange(0.25, 0.75), 24, W - 24), y: platform.y - randomRange(36, 58), phase: Math.random() * Math.PI * 2 });
      if (platforms.length % 8 === 0) enemies.push({ x: clamp(platform.x + randomRange(-45, platform.w + 45), 24, W - 24), y: platform.y - 78, radius: 13, direction: Math.random() < 0.5 ? -1 : 1, speed: randomRange(30, 55), alive: true });
    }
  }

  function cameraY() {
    return camera ? camera.y : H / 2;
  }

  function bounce(platform) {
    const spring = platform.type === "spring";
    player.vy = spring ? -755 : -555;
    player.squashX = spring ? 0.78 : 0.88;
    player.squashY = spring ? 1.23 : 1.12;
    levelPulse = spring ? 1 : 0.55;
    particles && particles.burst(player.x, player.y + 16, spring ? ["#fff2a1", "#ffba56", "#ffffff"] : ["#eaffcd", "#ffffff", "#7ed89b"], spring ? 17 : 9, { speed: spring ? 120 : 65, lifeMin: 150, lifeMax: 340, gravity: 80, sizeMin: 1.5, sizeMax: 3.2 });
    beep(spring ? 810 : 610, spring ? 0.095 : 0.055, "triangle", spring ? 0.045 : 0.026);
    if (platform.type === "break") platform.breaking = 1;
    else if (platform.type !== "moving") lastSafePlatform = platform.y;
  }

  function update(dt) {
    if (gameOver) return;
    time += dt;
    const seconds = dt / 1000;
    let direction = 0;
    if (input) direction = input.axis("arrowleft", "arrowright") || input.axis("a", "d");
    if (tapSteerTimer > 0) {
      tapSteerTimer = Math.max(0, tapSteerTimer - dt);
      if (!direction && touchTarget == null) direction = tapSteer;
      if (tapSteerTimer === 0) tapSteer = 0;
    }
    if (touchTarget != null) direction = clamp((touchTarget - player.x) / 75, -1, 1);
    const targetVx = direction * 315;
    player.vx = lerp(player.vx, targetVx, Math.min(1, seconds * 8));
    if (Math.abs(player.vx) > 8) player.facing = Math.sign(player.vx);
    player.x += player.vx * seconds;
    if (player.x < -18) player.x = W + 18;
    if (player.x > W + 18) player.x = -18;

    const previousBottom = player.y + player.height / 2;
    player.vy += 1320 * seconds;
    player.y += player.vy * seconds;
    const currentBottom = player.y + player.height / 2;

    for (const platform of platforms) {
      if (platform.type === "moving" && !platform.breaking) {
        platform.x += platform.direction * platform.speed * seconds;
        if (platform.x < 5 || platform.x + platform.w > W - 5) platform.direction *= -1;
      }
      if (platform.breaking && platform.breaking > 0) platform.breaking += seconds * 2.2;
      if (platform.type === "break" && platform.breaking > 1.05) platform.gone = true;
    }

    if (player.vy > 0) {
      for (const platform of platforms) {
        if (platform.gone) continue;
        const overlaps = player.x + 12 > platform.x && player.x - 12 < platform.x + platform.w;
        if (overlaps && previousBottom <= platform.y + 2 && currentBottom >= platform.y && player.y < platform.y + 22) {
          player.y = platform.y - player.height / 2;
          bounce(platform);
          break;
        }
      }
    }

    for (const coin of coins) {
      if (coin.collected) continue;
      if (Math.hypot(player.x - coin.x, player.y - coin.y) < 25) {
        coin.collected = true;
        coinScore += 1;
        particles && particles.burst(coin.x, coin.y, ["#fff2a1", "#ffca52", "#ffffff"], 14, { speed: 100, lifeMin: 170, lifeMax: 370, gravity: 35 });
        beep(960, 0.07, "sine", 0.035);
      }
    }

    for (const enemy of enemies) {
      if (!enemy.alive) continue;
      enemy.x += enemy.direction * enemy.speed * seconds;
      if (enemy.x < 22 || enemy.x > W - 22) enemy.direction *= -1;
      const dx = player.x - enemy.x;
      const dy = (player.y + 5) - enemy.y;
      if (Math.hypot(dx, dy) < enemy.radius + 17) {
        if (player.vy > 0 && player.y < enemy.y - 5) {
          enemy.alive = false;
          player.vy = -640;
          score += 12;
          particles && particles.burst(enemy.x, enemy.y, ["#ffb1a2", "#ffffff", "#ffd56d"], 20, { speed: 150, lifeMin: 180, lifeMax: 430 });
          beep(740, 0.07, "square", 0.028);
        } else {
          gameOver = true;
          score = Math.max(score, Math.floor((startY - highestY) / 10) + coinScore * 25);
          if (gameApi) gameApi.score = score;
          endGame("A little bug got you!");
          return;
        }
      }
    }

    highestY = Math.min(highestY, player.y);
    score = Math.max(score, Math.floor((startY - highestY) / 10) + coinScore * 25);
    if (gameApi) gameApi.score = score;
    player.squashX = lerp(player.squashX, 1, Math.min(1, seconds * 7));
    player.squashY = lerp(player.squashY, 1, Math.min(1, seconds * 7));
    levelPulse = Math.max(0, levelPulse - seconds * 2.3);

    if (camera) {
      const targetY = Math.min(camera.y, player.y + 103);
      camera.follow({ x: W / 2, y: targetY }, { smoothing: 8 });
      camera.update(dt);
    }

    spawnAbove();
    const worldBottom = cameraY() + H / 2;
    if (player.y - player.height > worldBottom + 34) {
      gameOver = true;
      if (gameApi) gameApi.score = score;
      endGame("Missed the next platform!");
      return;
    }

    platforms = platforms.filter(platform => !platform.gone && platform.y < cameraY() + H + 100);
    coins = coins.filter(coin => !coin.collected && coin.y < cameraY() + H + 80);
    enemies = enemies.filter(enemy => enemy.alive && enemy.y < cameraY() + H + 100);
  }

  function draw() {
    drawBackdrop(ctx, W, H, cameraY(), time);
    ctx.save();
    if (camera) camera.apply(ctx);
    else ctx.translate(0, H / 2 - cameraY());

    platforms.forEach(platform => {
      if (platform.gone) return;
      ctx.save();
      if (platform.breaking) ctx.translate(Math.sin(time * 0.04) * platform.breaking * 2, platform.breaking * platform.breaking * 10);
      if (platform.type === "break" && platform.breaking > 0) ctx.globalAlpha = Math.max(0, 1 - platform.breaking * 0.68);
      drawPlatform(ctx, platform, time);
      ctx.restore();
    });
    coins.forEach(coin => drawCoin(ctx, coin, time));
    enemies.forEach(enemy => {
      ctx.save();
      ctx.translate(enemy.x, enemy.y);
      ctx.fillStyle = "#7b5ca7";
      ctx.shadowColor = "#684e9a";
      ctx.shadowBlur = 9;
      ctx.beginPath();
      ctx.ellipse(0, 0, enemy.radius + 3, enemy.radius, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(-4, -3, 3.3, 0, Math.PI * 2);
      ctx.arc(5, -3, 3.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#20283d";
      ctx.beginPath();
      ctx.arc(-4, -3, 1.3, 0, Math.PI * 2);
      ctx.arc(5, -3, 1.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    drawHero(ctx, player, time);
    ctx.restore();

    ctx.save();
    ctx.fillStyle = "rgba(20,54,78,.52)";
    rounded(ctx, 18, 16, 150, 30, 12);
    ctx.fill();
    ctx.fillStyle = "#effcff";
    ctx.font = "800 11px system-ui";
    ctx.textAlign = "left";
    ctx.fillText("ALTITUDE  " + Math.floor((startY - highestY) / 10), 31, 36);
    if (levelPulse > 0) {
      ctx.globalAlpha = levelPulse;
      ctx.strokeStyle = "#fff3a6";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(player.x, 120, 25 + levelPulse * 17, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  reset();
  gameApi = {
    score,
    getHud: () => ({ left: "STEER ← → / A D · LAND ON EVERY PLATFORM", right: "<strong>Height:</strong> " + score + " · <strong>Coins:</strong> " + coinScore }),
    keydown(event) {
      if (event.key === " " && player && player.y > H + 100) reset();
    },
    pointer(x) { touchTarget = x; },
    move(x) {
      if (input && input.pointer.down) touchTarget = x;
    },
    pointerUp() { touchTarget = null; },
    key(event) {
      if (event.key === "ArrowLeft" || String(event.key).toLowerCase() === "a") {
        tapSteer = -1; tapSteerTimer = 220;
      } else if (event.key === "ArrowRight" || String(event.key).toLowerCase() === "d") {
        tapSteer = 1; tapSteerTimer = 220;
      }
    },
    update,
    draw,
    onDestroy() {
      camera && camera.reset({ x: W / 2, y: H / 2 });
    }
  };
  return gameApi;
}
