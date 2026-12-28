export function typeOf(tile) {
  if (tile == null) return null;
  return typeof tile === "object" ? tile.type : tile;
}

export function findMatchGroups(board) {
  if (!Array.isArray(board) || !board.length) return [];
  const rows = board.length;
  const cols = Math.max(0, ...board.map(row => row.length));
  const groups = [];

  for (let y = 0; y < rows; y += 1) {
    let x = 0;
    while (x < cols) {
      const type = typeOf(board[y][x]);
      if (type == null) { x += 1; continue; }
      let end = x + 1;
      while (end < cols && typeOf(board[y][end]) === type) end += 1;
      if (end - x >= 3) {
        const group = [];
        for (let cx = x; cx < end; cx += 1) group.push({ x: cx, y });
        groups.push(group);
      }
      x = end;
    }
  }

  for (let x = 0; x < cols; x += 1) {
    let y = 0;
    while (y < rows) {
      const type = typeOf(board[y][x]);
      if (type == null) { y += 1; continue; }
      let end = y + 1;
      while (end < rows && typeOf(board[end][x]) === type) end += 1;
      if (end - y >= 3) {
        const group = [];
        for (let cy = y; cy < end; cy += 1) group.push({ x, y: cy });
        groups.push(group);
      }
      y = end;
    }
  }

  const merged = [];
  for (const raw of groups) {
    let group = raw.slice();
    let changed = true;
    while (changed) {
      changed = false;
      for (let i = merged.length - 1; i >= 0; i -= 1) {
        const existing = merged[i];
        const keys = new Set(existing.map(cell => cell.x + ":" + cell.y));
        if (group.some(cell => keys.has(cell.x + ":" + cell.y))) {
          group = existing.concat(group.filter(cell => !keys.has(cell.x + ":" + cell.y)));
          merged.splice(i, 1);
          changed = true;
        }
      }
    }
    const unique = new Map(group.map(cell => [cell.x + ":" + cell.y, cell]));
    merged.push([...unique.values()]);
  }
  return merged;
}

export function hasLegalMove(board) {
  if (!Array.isArray(board) || !board.length) return false;
  const rows = board.length;
  const cols = board[0]?.length || 0;
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      for (const [dx, dy] of [[1, 0], [0, 1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx >= cols || ny >= rows) continue;
        if (typeOf(board[y][x]) === typeOf(board[ny][nx])) continue;
        const copy = board.map(row => row.slice());
        [copy[y][x], copy[ny][nx]] = [copy[ny][nx], copy[y][x]];
        if (findMatchGroups(copy).length) return true;
      }
    }
  }
  return false;
}

export function createStableBoard(rows = 8, cols = 8, typeCount = 6, random = Math.random) {
  const board = Array.from({ length: rows }, () => Array(cols).fill(null));
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const choices = [];
      for (let type = 0; type < typeCount; type += 1) {
        const horizontalMatch = x >= 2 && board[y][x - 1] === type && board[y][x - 2] === type;
        const verticalMatch = y >= 2 && board[y - 1][x] === type && board[y - 2][x] === type;
        if (!horizontalMatch && !verticalMatch) choices.push(type);
      }
      board[y][x] = choices[Math.floor(random() * choices.length)];
    }
  }
  if (!hasLegalMove(board)) {
    for (let attempt = 0; attempt < 30 && !hasLegalMove(board); attempt += 1) {
      const cells = board.flat();
      for (let i = cells.length - 1; i > 0; i -= 1) {
        const j = Math.floor(random() * (i + 1));
        [cells[i], cells[j]] = [cells[j], cells[i]];
      }
      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < cols; x += 1) board[y][x] = cells[y * cols + x];
      }
    }
  }
  return board;
}


export function findHintMove(board) {
  if (!Array.isArray(board) || !board.length) return null;
  const rows = board.length;
  const cols = board[0]?.length || 0;
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      for (const [dx, dy] of [[1, 0], [0, 1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx >= cols || ny >= rows || typeOf(board[y][x]) === typeOf(board[ny][nx])) continue;
        const copy = board.map(row => row.slice());
        [copy[y][x], copy[ny][nx]] = [copy[ny][nx], copy[y][x]];
        if (findMatchGroups(copy).length) return [{ x, y }, { x: nx, y: ny }];
      }
    }
  }
  return null;
}
