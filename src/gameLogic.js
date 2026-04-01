const ROWS = 6;
const COLS = 7;
const EMPTY = 0;
const PLAYER = 1;
const MACHINE = 2;

const createBoard = () => Array.from({ length: ROWS }, () => Array(COLS).fill(EMPTY));

const getAvailableRow = (board, col) => {
  for (let row = ROWS - 1; row >= 0; row--) {
    if (board[row][col] === EMPTY) {
      return row;
    }
  }
  return -1;
};

const getValidColumns = (board) =>
  Array.from({ length: COLS }, (_, index) => index).filter(
    (col) => board[0][col] === EMPTY
  );

const dropPiece = (board, col, piece) => {
  const row = getAvailableRow(board, col);
  if (row === -1) {
    return null;
  }
  const newBoard = board.map((r) => [...r]);
  newBoard[row][col] = piece;
  return { board: newBoard, row };
};

const checkDirection = (board, row, col, deltaRow, deltaCol, piece) => {
  let count = 0;
  for (let i = 0; i < 4; i++) {
    const currentRow = row + i * deltaRow;
    const currentCol = col + i * deltaCol;
    if (
      currentRow >= 0 &&
      currentRow < ROWS &&
      currentCol >= 0 &&
      currentCol < COLS &&
      board[currentRow][currentCol] === piece
    ) {
      count++;
    } else {
      break;
    }
  }
  return count === 4;
};

const DIRECTIONS = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
];

const checkWin = (board, piece) => {
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      for (const [deltaRow, deltaCol] of DIRECTIONS) {
        if (checkDirection(board, row, col, deltaRow, deltaCol, piece)) {
          return true;
        }
      }
    }
  }
  return false;
};

const isBoardFull = (board) => board[0].every((cell) => cell !== EMPTY);

export {
  ROWS,
  COLS,
  EMPTY,
  PLAYER,
  MACHINE,
  createBoard,
  getAvailableRow,
  getValidColumns,
  dropPiece,
  checkWin,
  isBoardFull,
};
