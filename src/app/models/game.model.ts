export type Mark = 'X' | 'O';
export type Cell = Mark | null;
export type Board = Cell[];
export type GameMode = 'cpu' | '2p';

export interface WinResult {
  mark: Mark;
  line: number[];
}
