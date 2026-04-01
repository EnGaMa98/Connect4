import {
  ROWS,
  COLS,
  EMPTY,
  PLAYER,
  MACHINE,
  getAvailableRow,
  getValidColumns,
  checkWin,
  isBoardFull,
} from "./gameLogic";

const CENTER_COL = Math.floor(COLS / 2);

const DIFFICULTY_EASY = "easy";
const DIFFICULTY_MEDIUM = "medium";
const DIFFICULTY_HARD = "hard";
const DIFFICULTY_EXTREME = "extreme";

const DEPTH_BY_DIFFICULTY = {
  [DIFFICULTY_EASY]: 2,
  [DIFFICULTY_MEDIUM]: 4,
  [DIFFICULTY_HARD]: 6,
  [DIFFICULTY_EXTREME]: 10,
};

const MISTAKE_CHANCE = {
  [DIFFICULTY_EASY]: 0.35,
  [DIFFICULTY_MEDIUM]: 0.1,
  [DIFFICULTY_HARD]: 0.05,
  [DIFFICULTY_EXTREME]: 0.01,
};

const evaluateWindow = (window, piece) => {
  const opponent = piece === MACHINE ? PLAYER : MACHINE;
  const pieceCount = window.filter((cell) => cell === piece).length;
  const emptyCount = window.filter((cell) => cell === EMPTY).length;
  const opponentCount = window.filter((cell) => cell === opponent).length;

  if (pieceCount === 4) {
    return 100000;
  }
  if (opponentCount === 4) {
    return -100000;
  }
  if (pieceCount === 3 && emptyCount === 1) {
    return 50;
  }
  if (pieceCount === 2 && emptyCount === 2) {
    return 10;
  }
  if (opponentCount === 3 && emptyCount === 1) {
    return -40;
  }
  if (opponentCount === 2 && emptyCount === 2) {
    return -5;
  }
  return 0;
};

const scorePosition = (board, piece) => {
  let score = 0;

  const centerCount = board.reduce(
    (acc, row) => acc + (row[CENTER_COL] === piece ? 1 : 0),
    0
  );
  score += centerCount * 6;

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col <= COLS - 4; col++) {
      const window = board[row].slice(col, col + 4);
      score += evaluateWindow(window, piece);
    }
  }

  for (let col = 0; col < COLS; col++) {
    const column = board.map((row) => row[col]);
    for (let row = 0; row <= ROWS - 4; row++) {
      const window = column.slice(row, row + 4);
      score += evaluateWindow(window, piece);
    }
  }

  for (let row = 0; row <= ROWS - 4; row++) {
    for (let col = 0; col <= COLS - 4; col++) {
      const window = [0, 1, 2, 3].map((i) => board[row + i][col + i]);
      score += evaluateWindow(window, piece);
    }
  }

  for (let row = 3; row < ROWS; row++) {
    for (let col = 0; col <= COLS - 4; col++) {
      const window = [0, 1, 2, 3].map((i) => board[row - i][col + i]);
      score += evaluateWindow(window, piece);
    }
  }

  return score;
};

const getOrderedColumns = () => {
  const columns = Array.from({ length: COLS }, (_, index) => index);
  columns.sort(
    (colA, colB) => Math.abs(CENTER_COL - colA) - Math.abs(CENTER_COL - colB)
  );
  return columns;
};

const ORDERED_COLUMNS = getOrderedColumns();

const minimax = (board, depth, alpha, beta, isMaximizing) => {
  const validColumns = getValidColumns(board);
  const isTerminal =
    checkWin(board, MACHINE) ||
    checkWin(board, PLAYER) ||
    isBoardFull(board);

  if (depth === 0 || isTerminal) {
    if (checkWin(board, MACHINE)) {
      return { score: 1000000 + depth, column: null };
    }
    if (checkWin(board, PLAYER)) {
      return { score: -1000000 - depth, column: null };
    }
    if (isBoardFull(board)) {
      return { score: 0, column: null };
    }
    return { score: scorePosition(board, MACHINE), column: null };
  }

  const columnsToCheck = ORDERED_COLUMNS.filter((col) =>
    validColumns.includes(col)
  );

  if (isMaximizing) {
    let bestScore = -Infinity;
    let bestColumn = columnsToCheck[0];

    for (const col of columnsToCheck) {
      const row = getAvailableRow(board, col);
      const newBoard = board.map((r) => [...r]);
      newBoard[row][col] = MACHINE;

      const { score } = minimax(newBoard, depth - 1, alpha, beta, false);

      if (score > bestScore) {
        bestScore = score;
        bestColumn = col;
      }
      alpha = Math.max(alpha, bestScore);
      if (alpha >= beta) {
        break;
      }
    }

    return { score: bestScore, column: bestColumn };
  }

  let bestScore = Infinity;
  let bestColumn = columnsToCheck[0];

  for (const col of columnsToCheck) {
    const row = getAvailableRow(board, col);
    const newBoard = board.map((r) => [...r]);
    newBoard[row][col] = PLAYER;

    const { score } = minimax(newBoard, depth - 1, alpha, beta, true);

    if (score < bestScore) {
      bestScore = score;
      bestColumn = col;
    }
    beta = Math.min(beta, bestScore);
    if (alpha >= beta) {
      break;
    }
  }

  return { score: bestScore, column: bestColumn };
};

const getBestMove = (board, difficulty = DIFFICULTY_HARD) => {
  const depth = DEPTH_BY_DIFFICULTY[difficulty];
  const mistakeChance = MISTAKE_CHANCE[difficulty];

  if (mistakeChance > 0 && Math.random() < mistakeChance) {
    const validColumns = getValidColumns(board);
    return validColumns[Math.floor(Math.random() * validColumns.length)];
  }

  const { column } = minimax(board, depth, -Infinity, Infinity, true);
  return column;
};

export {
  getBestMove,
  DIFFICULTY_EASY,
  DIFFICULTY_MEDIUM,
  DIFFICULTY_HARD,
  DIFFICULTY_EXTREME,
};
