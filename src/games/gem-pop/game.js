import { clamp, lerp } from "../../core/math.js";
import { findMatchGroups, createStableBoard, hasLegalMove, findHintMove } from "./logic.js";

const SIZE = 8;
const CELL = 43;
const ORIGIN_X = 148;
const ORIGIN_Y = 67;
const TYPE_COLORS = [
  { top: "#fff2a1", mid: "#f7b83f", dark: "#b55b24", shine: "#fff9d8" },
  { top: "#b6f7ff", mid: "#45bcd4", dark: "#2472a8", shine: "#e5ffff" },
  { top: "#baffcd", mid: "#49cb91", dark: "#23815e", shine: "#eefff0" },
  { top: "#ffc4ef", mid: "#d56ac4", dark: "#8444a5", shine: "#fff0ff" },
  { top: "#d5c6ff", mid: "#8879e6", dark: "#4b4da9", shine: "#f3edff" },
  { top: "#ffb9b1", mid: "#f16b79", dark: "#a83b64", shine: "#fff0dd" }
];

export function adjacentCells(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;
}

function tile(type) {
  return { type, special: null, fallOffset: 0, spawnScale: 1 };
}

function rounded(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawGem(ctx, x, y, type, special, radius, time, scale = 1, alpha = 1) {
  const colors = TYPE_COLORS[type % TYPE_COLORS.length];
  const pulse = special ? 1 + Math.sin(time * 0.008) * 0.035 : 1;
  const r = radius * scale * pulse;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.shadowColor = colors.mid;
  ctx.shadowBlur = special ? 17 : 9;

  const gradient = ctx.createLinearGradient(-r * 0.5, -r, r * 0.55, r);
  gradient.addColorStop(0, colors.top);
  gradient.addColorStop(0.52, colors.mid);
  gradient.addColorStop(1, colors.dark);
  ctx.fillStyle = gradient;

  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(r * 0.88, -r * 0.43);
  ctx.lineTo(r * 0.75, r * 0.56);
  ctx.lineTo(0, r);
  ctx.lineTo(-r * 0.75, r * 0.56);
  ctx.lineTo(-r * 0.88, -r * 0.43);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255,255,255,.62)";
  ctx.lineWidth = 1.15;
  ctx.stroke();

  ctx.fillStyle = "rgba(255,255,255,.22)";
  ctx.beginPath();
  ctx.moveTo(0, -r + 2);
  ctx.lineTo(r * 0.67, -r * 0.32);
  ctx.lineTo(0, -r * 0.03);
  ctx.lineTo(-r * 0.67, -r * 0.32);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgba(255,255,255,.18)";
  ctx.beginPath();
  ctx.moveTo(-r * 0.67, -r * 0.18);
  ctx.lineTo(-r * 0.48, r * 0.45);
  ctx.lineTo(0, r * 0.82);
  ctx.lineTo(0, -r * 0.03);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = colors.shine;
  ctx.globalAlpha *= 0.72;
  ctx.beginPath();
  ctx.ellipse(-r * 0.28, -r * 0.38, r * 0.12, r * 0.24, -0.5, 0, Math.PI * 2);
  ctx.fill();

  if (special === "row" || special === "column") {
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "#fff6bd";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    if (special === "row") {
      ctx.moveTo(-r * 0.55, 0);
      ctx.lineTo(r * 0.55, 0);
    } else {
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(0, r * 0.55);
    }
    ctx.stroke();
    ctx.fillStyle = "#fff6bd";
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (special === "rainbow") {
    ctx.globalAlpha = alpha;
    const hue = (time * 0.15) % 360;
    ctx.strokeStyle = "hsl(" + hue + ",100%,88%)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(0, 0, 3.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function createGemPop({ ctx, W = 640, H = 420, runtime, endGame = () => {}, beep = () => {} } = {}) {
  if (!ctx) throw new Error("Gem Pop needs a canvas context.");

  const particles = runtime && runtime.particles;
  let board;
  let selected;
  let state;
  let timer;
  let swapAnim;
  let clearing;
  let fallingProgress;
  let moves;
  let score;
  let target;
  let level;
  let chain;
  let levelClearTimer;
  let message;
  let messageTimer;
  let gameOver;
  let time;
  let gameApi;
  let lastSwapType;
  let hintCells = null;

  function newBoard() {
    const types = createStableBoard(SIZE, SIZE, TYPE_COLORS.length);
    board = types.map(row => row.map(tile));
    if (!hasLegalMove(board)) return newBoard();
  }

  function cellAt(x, y) {
    const gx = Math.floor((x - ORIGIN_X) / CELL);
    const gy = Math.floor((y - ORIGIN_Y) / CELL);
    if (gx < 0 || gy < 0 || gx >= SIZE || gy >= SIZE) return null;
    return { x: gx, y: gy };
  }

  function positionOf(cell) {
    return { x: ORIGIN_X + cell.x * CELL + CELL / 2, y: ORIGIN_Y + cell.y * CELL + CELL / 2 };
  }

  function getTile(cell) {
    return cell && board[cell.y] && board[cell.y][cell.x];
  }

  function setMessage(text, color = "#fff0a5", duration = 650) {
    message = { text, color };
    messageTimer = duration;
  }

  function reset() {
    newBoard();
    selected = null;
    state = "idle";
    timer = 0;
    swapAnim = null;
    clearing = [];
    fallingProgress = 1;
    moves = 24;
    score = 0;
    target = 2200 + (level - 1) * 1100;
    chain = 1;
    levelClearTimer = 0;
    message = null;
    messageTimer = 0;
    gameOver = false;
    time = 0;
    lastSwapType = null;
    hintCells = null;
  }

  function swapTiles(a, b) {
    const temp = board[a.y][a.x];
    board[a.y][a.x] = board[b.y][b.x];
    board[b.y][b.x] = temp;
  }

  function beginSwap(a, b) {
    if (state !== "idle" || !adjacentCells(a, b)) return false;
    const aTile = getTile(a);
    const bTile = getTile(b);
    lastSwapType = aTile && aTile.special === "rainbow" ? bTile.type : (bTile && bTile.special === "rainbow" ? aTile.type : null);
    swapTiles(a, b);
    swapAnim = { a, b, aTile, bTile, elapsed: 0, duration: 145 };
    state = "swapping";
    selected = null;
    hintCells = null;
    beep(380, 0.04, "triangle", 0.02);
    return true;
  }

  function expandSpecials(clearSet, keep) {
    const queue = [...clearSet];
    const activated = new Set();
    while (queue.length) {
      const key = queue.pop();
      if (activated.has(key)) continue;
      activated.add(key);
      const parts = key.split(":").map(Number);
      const x = parts[0], y = parts[1];
      const gem = board[y] && board[y][x];
      if (!gem || !gem.special) continue;
      if (gem.special === "row") {
        for (let cx = 0; cx < SIZE; cx += 1) {
          const next = cx + ":" + y;
          if (!clearSet.has(next)) { clearSet.add(next); queue.push(next); }
        }
      } else if (gem.special === "column") {
        for (let cy = 0; cy < SIZE; cy += 1) {
          const next = x + ":" + cy;
          if (!clearSet.has(next)) { clearSet.add(next); queue.push(next); }
        }
      } else if (gem.special === "rainbow") {
        const color = lastSwapType == null ? Math.floor(Math.random() * TYPE_COLORS.length) : lastSwapType;
        for (let cy = 0; cy < SIZE; cy += 1) {
          for (let cx = 0; cx < SIZE; cx += 1) {
            if (board[cy][cx] && board[cy][cx].type === color) {
              const next = cx + ":" + cy;
              if (!clearSet.has(next)) { clearSet.add(next); queue.push(next); }
            }
          }
        }
      }
    }
    if (keep) clearSet.delete(keep.x + ":" + keep.y);
    return clearSet;
  }

  function clearMatches(groups) {
    const clearSet = new Set();
    let specialKeep = null;
    let specialType = null;
    let bestGroup = null;

    for (const group of groups) {
      for (const cell of group) clearSet.add(cell.x + ":" + cell.y);
      if (group.length >= 4 && (!bestGroup || group.length > bestGroup.length)) bestGroup = group;
    }

    if (bestGroup) {
      const center = bestGroup[Math.floor(bestGroup.length / 2)];
      const horizontal = bestGroup.every(cell => cell.y === bestGroup[0].y);
      specialType = bestGroup.length >= 5 ? "rainbow" : (horizontal ? "row" : "column");
      specialKeep = center;
    }

    expandSpecials(clearSet, specialKeep);
    clearing = [];
    clearSet.forEach(key => {
      const parts = key.split(":").map(Number);
      const x = parts[0], y = parts[1];
      const gem = board[y][x];
      if (!gem) return;
      clearing.push({ x, y, gem });
    });

    if (specialKeep && board[specialKeep.y][specialKeep.x]) {
      const gem = board[specialKeep.y][specialKeep.x];
      gem.special = specialType;
      clearSet.delete(specialKeep.x + ":" + specialKeep.y);
    }

    const clearedCount = clearSet.size;
    if (clearedCount === 0) {
      state = "idle";
      clearing = [];
      return;
    }

    score += clearedCount * 60 * chain;
    if (gameApi) gameApi.score = score;
    for (const key of clearSet) {
      const parts = key.split(":").map(Number);
      const x = parts[0], y = parts[1];
      const pos = positionOf({ x, y });
      particles && particles.burst(pos.x, pos.y, [TYPE_COLORS[board[y][x]?.type || 0].shine, "#ffffff", TYPE_COLORS[board[y][x]?.type || 0].mid], 5 + Math.min(7, chain), { speed: 74 + chain * 9, lifeMin: 150, lifeMax: 310, gravity: 42, sizeMin: 1.4, sizeMax: 3.1 });
    }
    state = "clearing";
    timer = 215;
    setMessage(chain > 1 ? "CASCADE x" + chain : (specialType ? "SPECIAL GEM!" : "NICE MATCH!"), specialType === "rainbow" ? "#fff0a5" : "#ffffff", 520);
    beep(520 + chain * 85 + clearedCount * 9, 0.09, "triangle", 0.035);
  }

  function checkMatches() {
    const groups = findMatchGroups(board);
    if (groups.length) clearMatches(groups);
    else {
      state = "idle";
      clearing = [];
      if (moves <= 0 && score < target) {
        gameOver = true;
        endGame("Out of moves!");
      } else if (!hasLegalMove(board)) {
        newBoard();
        selected = null;
        setMessage("NEW BOARD!", "#a8eeff", 750);
      }
    }
  }

  function collapseColumns() {
    for (let x = 0; x < SIZE; x += 1) {
      const existing = [];
      for (let y = 0; y < SIZE; y += 1) {
        if (board[y][x]) existing.push({ gem: board[y][x], oldY: y });
      }
      const newColumn = Array(SIZE).fill(null);
      const emptyCount = SIZE - existing.length;
      for (let y = 0; y < emptyCount; y += 1) {
        const gem = tile(Math.floor(Math.random() * TYPE_COLORS.length));
        gem.fallOffset = -(emptyCount - y) * CELL;
        newColumn[y] = gem;
      }
      existing.forEach(({ gem, oldY }, index) => {
        const newY = emptyCount + index;
        gem.fallOffset = (oldY - newY) * CELL;
        gem.spawnScale = 1;
        newColumn[newY] = gem;
      });
      for (let y = 0; y < SIZE; y += 1) board[y][x] = newColumn[y];
    }
    state = "falling";
    timer = 180;
    fallingProgress = 0;
  }

  function advanceLevel() {
    level += 1;
    target = 2200 + (level - 1) * 1100;
    moves = 24;
    chain = 1;
    newBoard();
    selected = null;
    levelClearTimer = 0;
    state = "idle";
    setMessage("LEVEL " + level + " · LET'S GO!", "#aaf5d9", 1200);
    beep(880, 0.14, "sine", 0.045);
  }

  function completeResolution() {
    const groups = findMatchGroups(board);
    if (groups.length) {
      chain += 1;
      clearMatches(groups);
      return;
    }
    chain = 1;
    state = "idle";
    if (score >= target) {
      levelClearTimer = 1300;
      state = "levelclear";
      setMessage("LEVEL COMPLETE!", "#fff0a5", 1250);
      particles && particles.burst(W / 2, H / 2, ["#fff0a5", "#ff8fc7", "#9cf5db", "#ffffff"], 65, { speed: 200, lifeMin: 260, lifeMax: 850, gravity: 95, sizeMin: 2, sizeMax: 5 });
      beep(1040, 0.18, "triangle", 0.045);
    } else if (moves <= 0) {
      gameOver = true;
      endGame("Out of moves!");
    } else if (!hasLegalMove(board)) {
      newBoard();
      setMessage("RESHUFFLED", "#a8eeff", 700);
    }
  }

  function update(dt) {
    if (gameOver) return;
    time += dt;
    if (messageTimer > 0) {
      messageTimer = Math.max(0, messageTimer - dt);
      if (messageTimer === 0) message = null;
    }
    if (state === "swapping" && swapAnim) {
      swapAnim.elapsed += dt;
      if (swapAnim.elapsed >= swapAnim.duration) {
        swapAnim = null;
        const groups = findMatchGroups(board);
        if (!groups.length) {
          state = "idle";
          // Invalid moves snap back and do not consume a turn.
          const prev = invalidSwap;
          if (prev) {
            swapTiles(prev.a, prev.b);
            invalidSwap = null;
          }
          setMessage("MAKE A MATCH", "#ffc4ae", 480);
          beep(190, 0.055, "sawtooth", 0.018);
        } else {
          invalidSwap = null;
          moves -= 1;
          chain = 1;
          clearMatches(groups);
        }
      }
    } else if (state === "clearing") {
      timer -= dt;
      if (timer <= 0) {
        const clearKeys = new Set(clearing.map(item => item.x + ":" + item.y));
        if (specialKeepKey) clearKeys.delete(specialKeepKey);
        for (const key of clearKeys) {
          const parts = key.split(":").map(Number);
          board[parts[1]][parts[0]] = null;
        }
        clearing = [];
        specialKeepKey = null;
        collapseColumns();
      }
    } else if (state === "falling") {
      timer -= dt;
      fallingProgress = clamp(1 - timer / 180, 0, 1);
      if (timer <= 0) {
        for (const row of board) for (const gem of row) if (gem) { gem.fallOffset = 0; gem.spawnScale = 1; }
        completeResolution();
      }
    } else if (state === "levelclear") {
      levelClearTimer -= dt;
      if (levelClearTimer <= 0) advanceLevel();
    }
  }

  let invalidSwap = null;
  let specialKeepKey = null;

  function startSwap(a, b) {
    if (!adjacentCells(a, b) || state !== "idle") return false;
    const aTile = board[a.y][a.x], bTile = board[b.y][b.x];
    invalidSwap = { a, b };
    specialKeepKey = null;
    lastSwapType = null;
    if (aTile && aTile.special === "rainbow") lastSwapType = bTile.type;
    else if (bTile && bTile.special === "rainbow") lastSwapType = aTile.type;
    swapTiles(a, b);
    swapAnim = { a, b, aTile, bTile, elapsed: 0, duration: 145 };
    state = "swapping";
    selected = null;
    return true;
  }

  function interact(cell) {
    if (!cell || state !== "idle") return;
    if (!selected) {
      selected = cell;
      return;
    }
    if (selected.x === cell.x && selected.y === cell.y) {
      selected = null;
      return;
    }
    if (adjacentCells(selected, cell)) {
      if (!startSwap(selected, cell)) selected = cell;
    } else {
      selected = cell;
    }
  }

  function drawCellGem(x, y, gem, selection = false, offsetY = 0, alpha = 1, scale = 1, offsetX = 0) {
    if (!gem) return;
    const posX = ORIGIN_X + x * CELL + CELL / 2 + offsetX;
    const posY = ORIGIN_Y + y * CELL + CELL / 2 + offsetY;
    drawGem(ctx, posX, posY, gem.type, gem.special, 16, time, scale, alpha);
    if (selection) {
      ctx.save();
      ctx.strokeStyle = "#fff5b0";
      ctx.lineWidth = 2.2;
      ctx.shadowColor = "#fff0a5";
      ctx.shadowBlur = 13;
      rounded(ctx, ORIGIN_X + x * CELL + 3 + offsetX, ORIGIN_Y + y * CELL + 3 + offsetY, CELL - 6, CELL - 6, 10);
      ctx.stroke();
      ctx.restore();
    }
  }

  function draw() {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#191c3b");
    bg.addColorStop(1, "#10172e");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(W / 2, H * 0.48, 20, W / 2, H * 0.48, 265);
    glow.addColorStop(0, "rgba(93,95,194,.24)");
    glow.addColorStop(1, "rgba(24,27,64,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.textAlign = "left";
    ctx.fillStyle = "#f7f4ff";
    ctx.font = "900 17px system-ui, sans-serif";
    ctx.fillText("GEM POP", 18, 27);
    ctx.fillStyle = "#aab7ea";
    ctx.font = "700 9px system-ui, sans-serif";
    ctx.fillText("LEVEL " + String(level).padStart(2, "0"), 18, 43);

    ctx.textAlign = "right";
    ctx.fillStyle = "#f5f0ff";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.fillText(score + " / " + target, W - 18, 25);
    ctx.fillStyle = "rgba(255,255,255,.14)";
    rounded(ctx, W - 174, 33, 156, 7, 4);
    ctx.fill();
    const progress = clamp(score / target, 0, 1);
    const bar = ctx.createLinearGradient(W - 174, 0, W - 18, 0);
    bar.addColorStop(0, "#f7b83f");
    bar.addColorStop(1, "#45c8d6");
    ctx.fillStyle = bar;
    rounded(ctx, W - 174, 33, 156 * progress, 7, 4);
    ctx.fill();

    ctx.fillStyle = "rgba(9,13,34,.5)";
    rounded(ctx, ORIGIN_X - 11, ORIGIN_Y - 10, SIZE * CELL + 22, SIZE * CELL + 21, 18);
    ctx.fill();
    ctx.strokeStyle = "rgba(186,197,255,.26)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    for (let y = 0; y < SIZE; y += 1) {
      for (let x = 0; x < SIZE; x += 1) {
        const gx = ORIGIN_X + x * CELL + 2;
        const gy = ORIGIN_Y + y * CELL + 2;
        ctx.fillStyle = (x + y) % 2 === 0 ? "rgba(255,255,255,.065)" : "rgba(255,255,255,.035)";
        rounded(ctx, gx, gy, CELL - 4, CELL - 4, 9);
        ctx.fill();
      }
    }

    let swapProgress = 1;
    if (swapAnim) swapProgress = clamp(swapAnim.elapsed / swapAnim.duration, 0, 1);
    for (let y = 0; y < SIZE; y += 1) {
      for (let x = 0; x < SIZE; x += 1) {
        const gem = board[y][x];
        if (!gem) continue;
        let dx = 0, dy = 0;
        if (swapAnim) {
          const a = swapAnim.a, b = swapAnim.b;
          if (gem === swapAnim.aTile) {
            dx = lerp((a.x - b.x) * CELL, 0, swapProgress);
            dy = lerp((a.y - b.y) * CELL, 0, swapProgress);
          } else if (gem === swapAnim.bTile) {
            dx = lerp((b.x - a.x) * CELL, 0, swapProgress);
            dy = lerp((b.y - a.y) * CELL, 0, swapProgress);
          }
        }
        let alpha = 1, scale = gem.spawnScale || 1;
        if (state === "clearing" && clearing.length) {
          const key = x + ":" + y;
          if (clearing.some(item => item.x + ":" + item.y === key)) {
            const p = clamp(timer / 215, 0, 1);
            alpha = p;
            scale = 0.68 + p * 0.32;
          }
        }
        if (state === "falling") {
          dy += (gem.fallOffset || 0) * (1 - fallingProgress);
          scale *= 0.88 + 0.12 * fallingProgress;
        }
        const selectedCell = selected && selected.x === x && selected.y === y;
        const hinted = hintCells && hintCells.some(cell => cell.x === x && cell.y === y);
        drawCellGem(x, y, gem, selectedCell || hinted, dy, alpha, scale, dx);
      }
    }

    ctx.fillStyle = "rgba(8,12,30,.56)";
    rounded(ctx, 18, H - 29, W - 36, 20, 9);
    ctx.fill();
    ctx.fillStyle = "#d4defc";
    ctx.font = "800 10px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("MOVES  " + moves, 29, H - 15);
    ctx.textAlign = "right";
    ctx.fillText("MATCH 3+  ·  4 = LINE BLAST  ·  5 = RAINBOW", W - 29, H - 15);

    if (message && messageTimer > 0) {
      ctx.save();
      ctx.globalAlpha = clamp(messageTimer / 180, 0, 1);
      ctx.textAlign = "center";
      ctx.font = "900 18px system-ui, sans-serif";
      ctx.shadowColor = message.color;
      ctx.shadowBlur = 14;
      ctx.fillStyle = message.color;
      ctx.fillText(message.text, W / 2, 53);
      ctx.restore();
    }
    ctx.restore();
  }

  level = 1;
  reset();
  gameApi = {
    score,
    getHud: () => ({ left: "TAP OR DRAG ADJACENT GEMS · MATCH 3 OR MORE", right: "<strong>Score:</strong> " + score + " · <strong>Level:</strong> " + level + " · <strong>Moves:</strong> " + moves }),
    pointer(x, y) {
      if (state !== "idle") return;
      const cell = cellAt(x, y);
      if (cell) interact(cell);
    },
    move() {},
    pointerUp(x, y) {
      if (state !== "idle") return;
      const cell = cellAt(x, y);
      if (cell && selected && adjacentCells(selected, cell)) {
        startSwap(selected, cell);
      } else if (cell && !selected) {
        selected = cell;
      } else if (cell && selected && (selected.x !== cell.x || selected.y !== cell.y)) {
        selected = cell;
      }
    },
    key(event) {
      if (state !== "idle") return;
      if (String(event.key).toLowerCase() === "h") {
        hintCells = findHintMove(board);
        if (hintCells) setMessage("TRY THIS SWAP", "#a9f4dc", 850);
        else setMessage("NO MOVES", "#ffcb9c", 600);
        return;
      }
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
        const origin = selected || { x: 3, y: 3 };
        const dx = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
        const dy = event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0;
        selected = { x: clamp(origin.x + dx, 0, SIZE - 1), y: clamp(origin.y + dy, 0, SIZE - 1) };
      } else if ((event.key === " " || event.key === "Enter") && selected) {
        const destination = { x: selected.x + 1 < SIZE ? selected.x + 1 : selected.x - 1, y: selected.y };
        startSwap(selected, destination);
      }
    },
    update,
    draw,
    onDestroy() {
      particles && particles.clear();
    }
  };
  return gameApi;
}
