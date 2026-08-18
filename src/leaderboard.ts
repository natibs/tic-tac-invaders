export type OpponentKind = "CPU" | "2P";

export interface LeaderboardEntry {
  initials: string;
  score: number;
  moves: number;
  opponent: OpponentKind;
  date: string;
}

const STORAGE_KEY = "ttInvaders.leaderboard";
const MAX_ENTRIES = 5;

// Seeded the first time the game runs on a machine so the leaderboard is
// never empty — all mock scores come from slow (5-move) wins, so any real
// win of 3 or 4 moves beats them easily.
const MOCK_ENTRIES: LeaderboardEntry[] = [
  { initials: "ARC", score: 100, moves: 5, opponent: "CPU", date: "1980-01-01" },
  { initials: "PXL", score: 100, moves: 5, opponent: "CPU", date: "1980-01-01" },
  { initials: "ZAP", score: 100, moves: 5, opponent: "2P", date: "1980-01-01" },
  { initials: "BIT", score: 100, moves: 5, opponent: "CPU", date: "1980-01-01" },
  { initials: "RAY", score: 100, moves: 5, opponent: "2P", date: "1980-01-01" },
];

function sortAndTrim(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return entries.sort((a, b) => b.score - a.score).slice(0, MAX_ENTRIES);
}

export function loadLeaderboard(): LeaderboardEntry[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seeded = sortAndTrim(MOCK_ENTRIES.slice());
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    /* fall through to reseed on corrupt data */
  }
  const seeded = sortAndTrim(MOCK_ENTRIES.slice());
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
  return seeded;
}

function saveLeaderboard(entries: LeaderboardEntry[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export function qualifiesForLeaderboard(score: number): boolean {
  const current = loadLeaderboard();
  if (current.length < MAX_ENTRIES) return true;
  return score > current[current.length - 1].score;
}

export function addLeaderboardEntry(entry: LeaderboardEntry): LeaderboardEntry[] {
  const current = loadLeaderboard();
  const updated = sortAndTrim([...current, entry]);
  saveLeaderboard(updated);
  return updated;
}
