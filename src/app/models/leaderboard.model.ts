export type OpponentKind = 'CPU' | '2P';

export interface LeaderboardEntry {
  initials: string;
  score: number;
  moves: number;
  opponent: OpponentKind;
  date: string;
}
