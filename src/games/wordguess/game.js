import { clear, fillText, roundedRect } from "../shared/canvas-kit.js";

export const WORD_GUESS_SOLUTIONS = Object.freeze([
  "APPLE", "BRAVE", "CLOUD", "DREAM", "FLAME", "GRAPE", "HONEY", "JUICE",
  "MANGO", "PLANT", "QUEST", "ROBOT", "SMILE", "TRAIN", "WORLD"
]);

export const WORD_GUESS_VALID_WORDS = new Set([
  ...WORD_GUESS_SOLUTIONS,
  "BEACH", "BLAST", "BLACK", "BRAIN", "BREAD", "BROWN", "CANDY", "CHAIR",
  "CLEAN", "CLOSE", "CRANE", "DANCE", "EARTH", "FROST", "GREEN", "HAPPY",
  "HEARD", "HORSE", "HOUSE", "LEMON", "LIGHT", "MOUSE", "MUSIC", "NIGHT",
  "PEACH", "PEARL", "PIANO", "QUICK", "RIVER", "ROUND", "SHARK", "SHEEP",
  "SHINE", "SLATE", "SMART", "SPACE", "STARE", "STONE", "STORM", "SUGAR",
  "TABLE", "TIGER", "WATER", "WATCH", "WHITE", "ZEBRA"
]);

const KEY_ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
const TILE = { size: 34, gap: 6, x: 0, y: 58 };

export function evaluateWordGuess(solution, guess) {
  const result = Array(5).fill("absent");
  const remaining = {};
  for (let i = 0; i < 5; i += 1) {
    if (guess[i] === solution[i]) {
      result[i] = "correct";
    } else {
      remaining[solution[i]] = (remaining[solution[i]] || 0) + 1;
    }
  }
  for (let i = 0; i < 5; i += 1) {
    if (result[i] === "correct") continue;
    if (remaining[guess[i]] > 0) {
      result[i] = "present";
      remaining[guess[i]] -= 1;
    }
  }
  return result;
}

export function createWordGuess({ ctx, W = 640, H = 420, beep = () => {}, endGame = () => {} } = {}) {
  let word, guess, history, tries, score, ended, won, message, keyboardState;

  function reset() {
    word = WORD_GUESS_SOLUTIONS[Math.floor(Math.random() * WORD_GUESS_SOLUTIONS.length)];
    guess = "";
    history = [];
    tries = 0;
    score = 0;
    ended = false;
    won = false;
    message = "Find the hidden five-letter word.";
    keyboardState = {};
  }

  function mergeKeyboardState(letter, status) {
    const rank = { absent: 1, present: 2, correct: 3 };
    const previous = keyboardState[letter];
    if (!previous || rank[status] > rank[previous]) keyboardState[letter] = status;
  }

  function submit() {
    if (ended) return false;
    if (guess.length !== 5) {
      message = "Enter all five letters.";
      beep(180, 0.035, "sine", 0.016);
      return false;
    }
    if (!WORD_GUESS_VALID_WORDS.has(guess)) {
      message = "That word isn't in the word list.";
      beep(180, 0.035, "sine", 0.016);
      return false;
    }

    const result = evaluateWordGuess(word, guess);
    history.push({ word: guess, result });
    for (let i = 0; i < guess.length; i += 1) mergeKeyboardState(guess[i], result[i]);
    tries += 1;

    if (guess === word) {
      won = true;
      ended = true;
      score = 100 + (6 - tries) * 20;
      message = "Brilliant! You found the word.";
      beep(880, 0.12, "triangle", 0.035);
      endGame("Word found!");
    } else if (tries >= 6) {
      ended = true;
      score = 0;
      message = "The word was " + word + ".";
      endGame("The word was " + word);
    } else {
      message = result.includes("correct") || result.includes("present")
        ? "Good clues. Try another word."
        : "No matching letters. Try again.";
      beep(330, 0.045, "triangle", 0.02);
    }
    guess = "";
    return true;
  }

  function key(event) {
    if (ended) return;
    const raw = String(event.key || "");
    const keyValue = raw.toUpperCase();
    if (raw === "Enter") {
      submit();
      return;
    }
    if (raw === "Backspace" || raw === "Delete") {
      guess = guess.slice(0, -1);
      message = "Find the hidden five-letter word.";
      return;
    }
    // Only A-Z keys are accepted. Numbers, punctuation and modified shortcuts are ignored.
    if (/^[A-Z]$/.test(keyValue) && guess.length < 5 && raw.length === 1) {
      guess += keyValue;
      message = "Find the hidden five-letter word.";
    }
  }

  function drawTile(x, y, letter, status) {
    const colors = {
      empty: ["#202d43", "#607089"],
      filled: ["#34445f", "#8193ad"],
      absent: ["#394355", "#566176"],
      present: ["#b58a3c", "#e5bd64"],
      correct: ["#3a9672", "#6dd4a5"]
    };
    const [fill, border] = colors[status || (letter ? "filled" : "empty")];
    roundedRect(ctx, x, y, TILE.size, TILE.size, 5);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.3;
    ctx.stroke();
    if (letter) fillText(ctx, letter, x + TILE.size / 2, y + TILE.size / 2, 19, "#ffffff", "center", 850);
  }

  function drawKey(x, y, width, label, state = "default") {
    const colors = {
      default: ["#4c5b73", "#ffffff"],
      absent: ["#202a3a", "#abb5c5"],
      present: ["#a77d35", "#ffffff"],
      correct: ["#328866", "#ffffff"]
    };
    const [fill, text] = colors[state];
    roundedRect(ctx, x, y, width, 24, 4);
    ctx.fillStyle = fill;
    ctx.fill();
    fillText(ctx, label, x + width / 2, y + 12, label.length > 1 ? 8 : 11, text, "center", 800);
  }

  function draw() {
    clear(ctx, W, H, "#141e30");
    const background = ctx.createLinearGradient(0, 0, 0, H);
    background.addColorStop(0, "#1d2c46");
    background.addColorStop(1, "#111827");
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, W, H);

    fillText(ctx, "WORD GUESS", W / 2, 20, 17, "#f3f6ff", "center", 900);
    fillText(ctx, "A REAL FIVE-LETTER WORD · SIX ATTEMPTS", W / 2, 40, 9, "#aebed5");
    const boardWidth = 5 * TILE.size + 4 * TILE.gap;
    const ox = (W - boardWidth) / 2;

    for (let row = 0; row < 6; row += 1) {
      for (let col = 0; col < 5; col += 1) {
        const entry = history[row];
        const letter = entry ? entry.word[col] : row === tries ? guess[col] : "";
        const status = entry ? entry.result[col] : letter ? "filled" : "empty";
        drawTile(ox + col * (TILE.size + TILE.gap), TILE.y + row * (TILE.size + TILE.gap), letter, status);
      }
    }

    fillText(ctx, message, W / 2, 303, 10, message.includes("word list") ? "#ffb4a9" : "#c7d7ee");
    const keyWidth = 30, keyGap = 4, keyHeight = 24;
    KEY_ROWS.forEach((row, rowIndex) => {
      const width = row.length * keyWidth + (row.length - 1) * keyGap;
      const startX = (W - width) / 2;
      const y = 317 + rowIndex * 29;
      row.split("").forEach((letter, index) => {
        drawKey(startX + index * (keyWidth + keyGap), y, keyWidth, letter, keyboardState[letter] || "default");
      });
    });
    const thirdWidth = 7 * keyWidth + 6 * keyGap;
    const thirdX = (W - thirdWidth) / 2;
    drawKey(thirdX - 52, 375, 48, "⌫");
    drawKey(thirdX + thirdWidth + 4, 375, 48, "ENTER");
  }

  reset();
  return {
    get score() { return score; },
    getHud: () => ({ left: "TYPE A VALID WORD · ENTER TO SUBMIT · BACKSPACE TO EDIT", right: "<strong>Guesses:</strong> " + tries + " / 6" }),
    getState: () => ({ guess, tries, score, ended, won, message, history: history.map(row => ({ ...row, result: [...row.result] })) }),
    key,
    submit,
    update() {},
    draw,
    onDestroy() { ended = true; }
  };
}
