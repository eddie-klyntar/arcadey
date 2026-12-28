import { clear, fillText, clamp } from "../shared/canvas-kit.js";

/**
 * Resolve a ball against one paddle using a swept face-crossing test.
 * outgoingDirection is +1 for the player's left paddle and -1 for the CPU's right paddle.
 * This prevents a fast ball from tunnelling through a paddle between updates.
 */
export function resolvePongPaddleHit(ball, paddle, previous, outgoingDirection) {
  const radius = ball.r || 0;
  if (ball.vx * outgoingDirection >= 0) return false;

  const faceX = outgoingDirection > 0
    ? paddle.x + paddle.width + radius
    : paddle.x - radius;
  const crossedFace = outgoingDirection > 0
    ? previous.x >= faceX && ball.x <= faceX
    : previous.x <= faceX && ball.x >= faceX;

  let impactY = ball.y;
  if (crossedFace) {
    const travel = ball.x - previous.x;
    const amount = travel ? clamp((faceX - previous.x) / travel, 0, 1) : 0;
    impactY = previous.y + (ball.y - previous.y) * amount;
  } else {
    const overlaps = ball.x + radius > paddle.x &&
      ball.x - radius < paddle.x + paddle.width &&
      ball.y + radius > paddle.y &&
      ball.y - radius < paddle.y + paddle.height;
    if (!overlaps) return false;
  }

  if (impactY + radius < paddle.y || impactY - radius > paddle.y + paddle.height) return false;

  const offset = clamp((impactY - (paddle.y + paddle.height / 2)) / (paddle.height / 2), -1, 1);
  const speed = Math.min(680, Math.hypot(ball.vx, ball.vy) * 1.055 + 18);
  const verticalSpeed = offset * 330;
  const horizontalSpeed = Math.sqrt(Math.max(210 * 210, speed * speed - verticalSpeed * verticalSpeed));

  ball.x = faceX;
  ball.y = impactY;
  ball.vx = outgoingDirection * horizontalSpeed;
  ball.vy = verticalSpeed;
  return true;
}

export function createPong({ ctx, W = 640, H = 420, runtime, beep = () => {}, endGame = () => {} } = {}) {
  const input = runtime && runtime.input;
  const paddleH = 104;
  const paddleW = 17;
  const playerX = 30;
  const cpuX = W - 30 - paddleW;
  let playerY, aiY, ball, score, opponent, serve, serveTimer, ended;

  function resetBall(direction) {
    ball = { x: W / 2, y: H / 2, vx: direction * 250, vy: (Math.random() - 0.5) * 190, r: 9, trail: [] };
    serve = true;
    serveTimer = 650;
  }

  function reset() {
    playerY = aiY = (H - paddleH) / 2;
    score = 0;
    opponent = 0;
    ended = false;
    resetBall(Math.random() > 0.5 ? 1 : -1);
  }

  function update(dt) {
    if (ended) return;
    const seconds = dt / 1000;
    const axis = input ? (input.axis("arrowup", "arrowdown") || input.axis("w", "s")) : 0;
    playerY = clamp(playerY + axis * 410 * seconds, 8, H - paddleH - 8);

    const target = ball.y - paddleH / 2;
    const aiSpeed = 285;
    aiY += clamp(target - aiY, -aiSpeed * seconds, aiSpeed * seconds);
    aiY = clamp(aiY, 8, H - paddleH - 8);

    if (serve) {
      serveTimer -= dt;
      if (serveTimer <= 0) serve = false;
      return;
    }

    const previousBall = { x: ball.x, y: ball.y };
    ball.trail.unshift({ x: ball.x, y: ball.y });
    if (ball.trail.length > 7) ball.trail.pop();
    ball.x += ball.vx * seconds;
    ball.y += ball.vy * seconds;

    if (ball.y < ball.r + 7 || ball.y > H - ball.r - 7) {
      ball.vy *= -1;
      ball.y = clamp(ball.y, ball.r + 7, H - ball.r - 7);
      beep(235, 0.025, "sine", 0.018);
    }

    const playerHit = resolvePongPaddleHit(
      ball,
      { x: playerX, y: playerY, width: paddleW, height: paddleH },
      previousBall,
      1
    );
    const cpuHit = !playerHit && resolvePongPaddleHit(
      ball,
      { x: cpuX, y: aiY, width: paddleW, height: paddleH },
      previousBall,
      -1
    );
    if (playerHit || cpuHit) beep(390 + Math.abs(ball.vy) * 0.35, 0.045, "triangle", 0.03);

    if (ball.x < -ball.r * 2 || ball.x > W + ball.r * 2) {
      if (ball.x < 0) opponent += 1;
      else score += 1;
      beep(ball.x < 0 ? 155 : 840, 0.09, "sine", 0.035);
      if (score >= 7 || opponent >= 7) {
        ended = true;
        endGame(score >= 7 ? "You win!" : "CPU wins!");
        return;
      }
      resetBall(ball.x < 0 ? 1 : -1);
    }
  }

  function drawPaddle(x, y, color, glow) {
    ctx.save();
    ctx.shadowColor = glow;
    ctx.shadowBlur = 18;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, paddleW, paddleH);
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(255,255,255,.45)";
    ctx.fillRect(x + 3, y + 7, 3, paddleH - 14);
    ctx.fillStyle = "rgba(0,0,0,.14)";
    ctx.fillRect(x + paddleW - 3, y + 5, 3, paddleH - 10);
    ctx.restore();
  }

  function draw() {
    clear(ctx, W, H, "#080f1c");
    const background = ctx.createLinearGradient(0, 0, W, H);
    background.addColorStop(0, "#101d31");
    background.addColorStop(1, "#090e1b");
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "rgba(255,255,255,.035)";
    for (let y = 18; y < H; y += 28) ctx.fillRect(W / 2 - 1, y, 2, 12);
    ctx.fillStyle = "rgba(255,255,255,.08)";
    ctx.fillRect(12, 8, W - 24, 2);
    ctx.fillRect(12, H - 10, W - 24, 2);

    drawPaddle(playerX, playerY, "#5df0d1", "rgba(93,240,209,.9)");
    drawPaddle(cpuX, aiY, "#ff799b", "rgba(255,121,155,.9)");

    ball.trail.forEach((point, index) => {
      const alpha = (1 - index / ball.trail.length) * 0.24;
      ctx.beginPath();
      ctx.arc(point.x, point.y, ball.r * (1 - index * 0.075), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(226,246,255,${alpha})`;
      ctx.fill();
    });
    ctx.save();
    ctx.shadowColor = "#fff";
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.restore();

    fillText(ctx, score, W / 2 - 55, 42, 30, "#70f0d7");
    fillText(ctx, opponent, W / 2 + 55, 42, 30, "#ff8aa6");
    fillText(ctx, "YOU", playerX + paddleW / 2, 20, 9, "#75ead6");
    fillText(ctx, "CPU", cpuX + paddleW / 2, 20, 9, "#ff93ad");

    if (serve) {
      ctx.fillStyle = "rgba(5,10,20,.68)";
      ctx.fillRect(W / 2 - 70, H / 2 + 27, 140, 30);
      fillText(ctx, "READY", W / 2, H / 2 + 42, 12, "#eaf4ff");
    }
  }

  reset();
  return {
    get score() { return score; },
    getHud: () => ({ left: "MOVE YOUR PADDLE · W / S OR ↑ / ↓ · FIRST TO 7", right: "<strong>You:</strong> " + score + " · <strong>CPU:</strong> " + opponent }),
    getState: () => ({ playerY, aiY, ball: { ...ball }, score, opponent, serve, ended, paddleH, paddleW }),
    move(x, y) { playerY = clamp(y - paddleH / 2, 8, H - paddleH - 8); },
    pointer(x, y) { this.move(x, y); },
    update,
    draw,
    key(event) {
      const key = String(event.key).toLowerCase();
      if (key === "arrowup" || key === "w") playerY = clamp(playerY - 38, 8, H - paddleH - 8);
      if (key === "arrowdown" || key === "s") playerY = clamp(playerY + 38, 8, H - paddleH - 8);
    },
    onDestroy() { ended = true; }
  };
}
