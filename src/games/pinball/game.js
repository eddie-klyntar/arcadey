import { clear, fillText, circle, clamp } from "../shared/canvas-kit.js";

export function createPinball({ ctx, W = 640, H = 420, runtime, beep = () => {}, endGame = () => {} } = {}) {
  const input = runtime && runtime.input;
  const bounds = { left: 42, right: W - 42, top: 22, drain: H + 16 };
  const bumpers = [
    { x: W * 0.30, y: H * 0.34, r: 24, value: 100, color: "#ffbf62" },
    { x: W * 0.50, y: H * 0.24, r: 27, value: 150, color: "#73dce1" },
    { x: W * 0.70, y: H * 0.38, r: 24, value: 100, color: "#e992bc" },
    { x: W * 0.50, y: H * 0.49, r: 18, value: 250, color: "#b99aff" }
  ];

  let ball, score, lives, ended, leftPressed, rightPressed, leftPulse, rightPulse, combo, lastHit, tableFlash;

  function parkBall() {
    ball = { x: W - 78, y: H - 44, vx: 0, vy: 0, r: 8, active: false, flipperHitAt: 0 };
    leftPulse = 0;
    rightPulse = 0;
  }

  function reset() {
    score = 0;
    lives = 3;
    ended = false;
    leftPressed = false;
    rightPressed = false;
    leftPulse = 0;
    rightPulse = 0;
    combo = 0;
    lastHit = 0;
    tableFlash = 0;
    parkBall();
  }

  function launch() {
    if (ended || ball.active) return;
    ball.active = true;
    ball.vx = -105;
    ball.vy = -410;
    beep(310, 0.07, "triangle", 0.03);
  }

  function getFlipper(side) {
    const left = side === "left";
    const pivot = {
      x: W / 2 + (left ? -53 : 53),
      y: H - 82
    };
    const pressed = left ? leftPressed : rightPressed;
    const angle = left
      ? (pressed ? -0.76 : -0.035)
      : (pressed ? Math.PI + 0.76 : Math.PI + 0.035);
    const length = 78;
    return {
      pivot,
      tip: { x: pivot.x + Math.cos(angle) * length, y: pivot.y + Math.sin(angle) * length },
      pressed
    };
  }

  function closestPointOnSegment(point, start, end) {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const lengthSquared = dx * dx + dy * dy || 1;
    const amount = clamp(((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared, 0, 1);
    return { x: start.x + dx * amount, y: start.y + dy * amount };
  }

  function collideFlipper(flipper, now) {
    const nearest = closestPointOnSegment(ball, flipper.pivot, flipper.tip);
    const dx = ball.x - nearest.x;
    const dy = ball.y - nearest.y;
    const distance = Math.hypot(dx, dy) || 1;
    const reach = ball.r + 8;
    if (distance >= reach || ball.vy <= 0 || now - ball.flipperHitAt < 105) return;

    const nx = dx / distance;
    const ny = dy / distance;
    ball.x = nearest.x + nx * (reach + 1);
    ball.y = nearest.y + ny * (reach + 1);
    ball.vy = -Math.max(320, Math.abs(ball.vy) * 0.72 + (flipper.pressed ? 310 : 110));
    ball.vx += (ball.x - flipper.pivot.x) * (flipper.pressed ? 1.9 : 0.8);
    ball.vx = clamp(ball.vx, -470, 470);
    score += flipper.pressed ? 35 : 10;
    combo += 1;
    ball.flipperHitAt = now;
    beep(flipper.pressed ? 760 : 530, 0.045, "triangle", 0.03);
  }

  function loseBall() {
    lives -= 1;
    combo = 0;
    beep(120, 0.18, "sawtooth", 0.03);
    if (lives <= 0) {
      ended = true;
      endGame("Table drained!");
    } else {
      parkBall();
    }
  }

  function update(dt) {
    if (ended) return;
    const seconds = dt / 1000;
    const now = lastHit + dt;
    lastHit = now;

    const leftDown = (input && input.isDown("arrowleft", "a")) || leftPulse > 0;
    const rightDown = (input && input.isDown("arrowright", "d")) || rightPulse > 0;
    leftPressed = !!leftDown;
    rightPressed = !!rightDown;
    leftPulse = Math.max(0, leftPulse - dt);
    rightPulse = Math.max(0, rightPulse - dt);
    tableFlash = Math.max(0, tableFlash - dt);

    if (!ball.active) return;

    ball.vy += 680 * seconds;
    ball.x += ball.vx * seconds;
    ball.y += ball.vy * seconds;

    // The narrow right-side plunger lane feeds the ball into the main playfield.
    if (ball.x > W - 105 && ball.y > H - 190) {
      ball.x = Math.min(ball.x, W - 60);
    } else if (ball.x > W - 55) {
      ball.x = W - 55;
      ball.vx = -Math.abs(ball.vx) * 0.82;
    }

    if (ball.x < bounds.left + ball.r) {
      ball.x = bounds.left + ball.r;
      ball.vx = Math.abs(ball.vx) * 0.84;
      beep(245, 0.025, "sine", 0.012);
    }
    if (ball.x > bounds.right - ball.r) {
      ball.x = bounds.right - ball.r;
      ball.vx = -Math.abs(ball.vx) * 0.84;
    }
    if (ball.y < bounds.top + ball.r) {
      ball.y = bounds.top + ball.r;
      ball.vy = Math.abs(ball.vy) * 0.82;
    }

    for (const bumper of bumpers) {
      const dx = ball.x - bumper.x;
      const dy = ball.y - bumper.y;
      const distance = Math.hypot(dx, dy) || 1;
      const reach = ball.r + bumper.r;
      if (distance < reach) {
        const nx = dx / distance;
        const ny = dy / distance;
        ball.x = bumper.x + nx * (reach + 1);
        ball.y = bumper.y + ny * (reach + 1);
        const dot = ball.vx * nx + ball.vy * ny;
        ball.vx = (ball.vx - 2 * dot * nx) * 1.12 + nx * 80;
        ball.vy = (ball.vy - 2 * dot * ny) * 1.12 + ny * 80;
        score += bumper.value;
        combo += 1;
        tableFlash = 130;
        beep(490 + Math.min(combo, 6) * 65, 0.065, "sine", 0.035);
        break;
      }
    }

    collideFlipper(getFlipper("left"), now);
    collideFlipper(getFlipper("right"), now);

    // Gentle drag keeps long rallies readable and caps runaway speeds.
    ball.vx *= Math.pow(0.999, dt / 16);
    ball.vy = clamp(ball.vy, -690, 690);
    ball.vx = clamp(ball.vx, -520, 520);

    if (ball.y > bounds.drain) loseBall();
  }

  function drawFlipper(flipper) {
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(0,0,0,.38)";
    ctx.lineWidth = 19;
    ctx.beginPath();
    ctx.moveTo(flipper.pivot.x, flipper.pivot.y + 3);
    ctx.lineTo(flipper.tip.x, flipper.tip.y + 3);
    ctx.stroke();
    ctx.strokeStyle = flipper.pressed ? "#f8ecad" : "#d9e9f3";
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(flipper.pivot.x, flipper.pivot.y);
    ctx.lineTo(flipper.tip.x, flipper.tip.y);
    ctx.stroke();
    ctx.strokeStyle = flipper.pressed ? "#ffffff" : "#8aa9bf";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(flipper.pivot.x, flipper.pivot.y - 2);
    ctx.lineTo(flipper.tip.x, flipper.tip.y - 2);
    ctx.stroke();
    ctx.restore();
    circle(ctx, flipper.pivot.x, flipper.pivot.y, 10, "#d2b66f", "#fff0c1", 2);
  }

  function draw() {
    clear(ctx, W, H, "#0c1422");
    const background = ctx.createLinearGradient(0, 0, W, H);
    background.addColorStop(0, "#142b3c");
    background.addColorStop(0.55, "#183c43");
    background.addColorStop(1, "#0c202b");
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.shadowColor = "#000";
    ctx.shadowBlur = 18;
    ctx.fillStyle = "#244957";
    ctx.fillRect(34, 18, W - 68, H - 30);
    ctx.restore();

    // Cabinet rails and plunger lane.
    ctx.strokeStyle = "#d6b875";
    ctx.lineWidth = 8;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(42, H - 12);
    ctx.lineTo(42, 22);
    ctx.lineTo(W - 42, 22);
    ctx.lineTo(W - 42, H - 12);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,245,200,.28)";
    ctx.lineWidth = 2;
    ctx.strokeRect(52, 32, W - 104, H - 66);
    ctx.fillStyle = "rgba(5,13,22,.34)";
    ctx.fillRect(W - 103, H - 178, 43, 132);
    ctx.strokeStyle = "#8aa4ad";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W - 103, H - 180);
    ctx.lineTo(W - 103, H - 16);
    ctx.moveTo(W - 60, H - 180);
    ctx.lineTo(W - 60, H - 16);
    ctx.stroke();

    // Pop bumpers with rings and highlights.
    bumpers.forEach((bumper, index) => {
      ctx.save();
      ctx.shadowColor = bumper.color;
      ctx.shadowBlur = 15 + tableFlash * 0.1;
      circle(ctx, bumper.x, bumper.y, bumper.r + 5, "#0d2330", bumper.color, 3);
      circle(ctx, bumper.x, bumper.y, bumper.r - 2, bumper.color, "#fff2cf", 2);
      circle(ctx, bumper.x - 6, bumper.y - 7, 6, "rgba(255,255,255,.56)");
      ctx.restore();
      fillText(ctx, String(index + 1), bumper.x, bumper.y + 1, 9, "#243545");
    });

    // Inlane/outlane guides and drain indicators.
    ctx.strokeStyle = "rgba(218,231,241,.5)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(170, H - 22);
    ctx.lineTo(218, H - 115);
    ctx.moveTo(W - 170, H - 22);
    ctx.lineTo(W - 218, H - 115);
    ctx.stroke();

    drawFlipper(getFlipper("left"));
    drawFlipper(getFlipper("right"));

    if (ball.active) {
      ctx.save();
      ctx.shadowColor = "#ffffff";
      ctx.shadowBlur = 14;
      circle(ctx, ball.x, ball.y, ball.r, "#f5fbff", "#9ac3da", 2);
      ctx.restore();
    } else {
      circle(ctx, ball.x, ball.y, ball.r, "#f5fbff", "#9ac3da", 2);
      fillText(ctx, "PRESS SPACE TO LAUNCH", W / 2 - 35, H - 49, 10, "#e4f0ff");
    }

    fillText(ctx, "PINBALL", W / 2, 15, 12, "#f8e7b4", "center", 900);
    fillText(ctx, "SCORE " + score + "   ·   BALLS " + lives + "   ·   COMBO " + combo, W / 2, H - 8, 10, "#edf6ff");
  }

  reset();
  return {
    get score() { return score; },
    getHud: () => ({
      left: "SPACE / LAUNCH BUTTON TO SERVE · HOLD ← / A AND → / D FOR FLIPPERS",
      right: "<strong>Score:</strong> " + score + " · <strong>Balls:</strong> " + lives + " · <strong>Combo:</strong> " + combo
    }),
    getState: () => ({
      ball: { ...ball }, score, lives, ended, combo,
      leftPressed, rightPressed,
      bumpers: bumpers.map(bumper => ({ ...bumper }))
    }),
    key(event) {
      const key = String(event.key).toLowerCase();
      if (key === " ") launch();
      if (key === "arrowleft" || key === "a") leftPulse = 160;
      if (key === "arrowright" || key === "d") rightPulse = 160;
    },
    pointer(x, y) {
      if (!ball.active) {
        launch();
        return;
      }
      if (x < W / 2) leftPulse = 180;
      else rightPulse = 180;
    },
    update,
    draw,
    onDestroy() { ended = true; }
  };
}
