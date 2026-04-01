import { useState, useCallback, useEffect, useRef } from "react";
import {
  ROWS,
  COLS,
  EMPTY,
  PLAYER,
  MACHINE,
  createBoard,
  dropPiece,
  checkWin,
  isBoardFull,
} from "./gameLogic";
import {
  getBestMove,
  DIFFICULTY_EASY,
  DIFFICULTY_MEDIUM,
  DIFFICULTY_HARD,
  DIFFICULTY_EXTREME,
} from "./ai";
import "./App.css";

const STATUS_PLAYING = "playing";
const STATUS_PLAYER_WINS = "player_wins";
const STATUS_MACHINE_WINS = "machine_wins";
const STATUS_DRAW = "draw";

const getStatusMessage = (status) => {
  const messages = {
    [STATUS_PLAYING]: "Tu turno",
    [STATUS_PLAYER_WINS]: "Has ganado!",
    [STATUS_MACHINE_WINS]: "La m\u00e1quina gana!",
    [STATUS_DRAW]: "Empate!",
  };
  return messages[status];
};

const DIFFICULTIES = [
  { value: DIFFICULTY_EASY, label: "F\u00e1cil" },
  { value: DIFFICULTY_MEDIUM, label: "Medio" },
  { value: DIFFICULTY_HARD, label: "Dif\u00edcil" },
  { value: DIFFICULTY_EXTREME, label: "Extremo" },
];

const getCellClass = (cell) => {
  if (cell === PLAYER) {
    return "cell cell-player";
  }
  if (cell === MACHINE) {
    return "cell cell-machine";
  }
  return "cell cell-empty";
};

function App() {
  const [board, setBoard] = useState(createBoard);
  const [status, setStatus] = useState(STATUS_PLAYING);
  const [thinking, setThinking] = useState(false);
  const [hoverCol, setHoverCol] = useState(null);
  const [difficulty, setDifficulty] = useState(DIFFICULTY_MEDIUM);

  const startNewGame = useCallback((currentDifficulty) => {
    const newBoard = createBoard();
    const machineStarts = Math.random() < 0.5;

    if (machineStarts) {
      setThinking(true);
      setBoard(newBoard);
      setStatus(STATUS_PLAYING);
      setHoverCol(null);

      setTimeout(() => {
        const bestCol = getBestMove(newBoard, currentDifficulty);
        const result = dropPiece(newBoard, bestCol, MACHINE);
        setBoard(result.board);
        setThinking(false);
      }, 300);
    } else {
      setBoard(newBoard);
      setStatus(STATUS_PLAYING);
      setThinking(false);
      setHoverCol(null);
    }
  }, []);

  const handleReset = useCallback(() => {
    startNewGame(difficulty);
  }, [difficulty, startNewGame]);

  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      startNewGame(difficulty);
    }
  }, []);

  const handleDifficultyChange = useCallback(
    (newDifficulty) => {
      setDifficulty(newDifficulty);
      startNewGame(newDifficulty);
    },
    [startNewGame]
  );

  const executeMachineMove = useCallback((currentBoard) => {
    setThinking(true);
    setTimeout(() => {
      const bestCol = getBestMove(currentBoard, difficulty);
      const result = dropPiece(currentBoard, bestCol, MACHINE);

      if (!result) {
        setThinking(false);
        return;
      }

      setBoard(result.board);

      if (checkWin(result.board, MACHINE)) {
        setStatus(STATUS_MACHINE_WINS);
      } else if (isBoardFull(result.board)) {
        setStatus(STATUS_DRAW);
      }

      setThinking(false);
    }, 300);
  }, [difficulty]);

  const handleColumnClick = useCallback(
    (col) => {
      if (status !== STATUS_PLAYING || thinking) {
        return;
      }

      const result = dropPiece(board, col, PLAYER);
      if (!result) {
        return;
      }

      setBoard(result.board);

      if (checkWin(result.board, PLAYER)) {
        setStatus(STATUS_PLAYER_WINS);
        return;
      }

      if (isBoardFull(result.board)) {
        setStatus(STATUS_DRAW);
        return;
      }

      executeMachineMove(result.board);
    },
    [board, status, thinking, executeMachineMove]
  );

  const isGameOver = status !== STATUS_PLAYING;

  return (
    <div className={"game-container"}>
      <h1 className={"game-title"}>Conecta 4</h1>

      <div className={"difficulty-selector"}>
        {DIFFICULTIES.map((level) => (
          <button
            key={level.value}
            className={
              difficulty === level.value
                ? "difficulty-button difficulty-active"
                : "difficulty-button"
            }
            onClick={() => handleDifficultyChange(level.value)}
            disabled={thinking}
          >
            {level.label}
          </button>
        ))}
      </div>

      <div className={"status-bar"}>
        <span
          className={
            status === STATUS_PLAYER_WINS
              ? "status status-win"
              : status === STATUS_MACHINE_WINS
                ? "status status-lose"
                : "status"
          }
        >
          {thinking ? "Pensando..." : getStatusMessage(status)}
        </span>
      </div>

      <div className={"board"}>
        <div className={"column-indicators"}>
          {Array.from({ length: COLS }, (_, colIndex) => (
            <div
              key={colIndex}
              className={
                hoverCol === colIndex && !isGameOver && !thinking
                  ? "indicator indicator-active"
                  : "indicator"
              }
            >
              <div className={"indicator-arrow"}>&#9660;</div>
            </div>
          ))}
        </div>

        <div className={"board-grid"}>
          {board.map((row, rowIndex) => (
            <div key={rowIndex} className={"board-row"}>
              {row.map((cell, colIndex) => (
                <div
                  key={colIndex}
                  className={"cell-container"}
                  onClick={() => handleColumnClick(colIndex)}
                  onMouseEnter={() => setHoverCol(colIndex)}
                  onMouseLeave={() => setHoverCol(null)}
                >
                  <div className={getCellClass(cell)} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {isGameOver ? (
        <button className={"reset-button"} onClick={handleReset}>
          Jugar de nuevo
        </button>
      ) : (
        <div className={"reset-placeholder"} />
      )}
    </div>
  );
}

export default App;
