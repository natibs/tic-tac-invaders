export type Mark = "X" | "O";
export type Cell = Mark | null;
export type Board = Cell[];

export const EMPTY_BOARD: Board = Array(9).fill(null);

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export interface WinResult {
  mark: Mark;
  line: number[];
}

export function checkWinner(board: Board): WinResult | null {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { mark: board[a] as Mark, line };
    }
  }
  return null;
}

export function isDraw(board: Board): boolean {
  return board.every((cell) => cell !== null) && !checkWinner(board);
}

export function countMoves(board: Board, mark: Mark): number {
  return board.filter((cell) => cell === mark).length;
}

function findWinningMove(board: Board, mark: Mark): number | null {
  for (let i = 0; i < 9; i++) {
    if (board[i] !== null) continue;
    const next = board.slice();
    next[i] = mark;
    if (checkWinner(next)) return i;
  }
  return null;
}

// Fixed priority order: center, then corners, then edges. Deliberately never
// blocks the opponent's threats — that's what keeps the CPU beatable while
// still following consistent, non-random logic (it always takes its own win).
const CELL_PRIORITY = [4, 0, 2, 6, 8, 1, 3, 5, 7];

export function computerMove(board: Board, aiMark: Mark): number {
  const winMove = findWinningMove(board, aiMark);
  if (winMove !== null) return winMove;

  for (const idx of CELL_PRIORITY) {
    if (board[idx] === null) return idx;
  }
  throw new Error("computerMove called on a full board");
}

export function scoreForWin(moves: number): number {
  return (6 - moves) * 100;
}
