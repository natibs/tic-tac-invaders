import { Injectable, signal } from '@angular/core';
import { LeaderboardEntry } from '../models/leaderboard.model';

const STORAGE_KEY = 'ttInvaders.leaderboard';
const MAX_ENTRIES = 5;

// Seeded the first time the game runs on a machine so the leaderboard is
// never empty — all mock scores come from slow (5-move) wins, so any real
// win of 3 or 4 moves beats them easily.
const MOCK_ENTRIES: LeaderboardEntry[] = [
  { initials: 'ARC', score: 100, moves: 5, opponent: 'CPU', date: '1980-01-01' },
  { initials: 'PXL', score: 100, moves: 5, opponent: 'CPU', date: '1980-01-01' },
  { initials: 'ZAP', score: 100, moves: 5, opponent: '2P', date: '1980-01-01' },
  { initials: 'BIT', score: 100, moves: 5, opponent: 'CPU', date: '1980-01-01' },
  { initials: 'RAY', score: 100, moves: 5, opponent: '2P', date: '1980-01-01' },
];

function sortAndTrim(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return entries.sort((a, b) => b.score - a.score).slice(0, MAX_ENTRIES);
}

@Injectable({ providedIn: 'root' })
export class LeaderboardService {
  private readonly entriesSig = signal<LeaderboardEntry[]>(this.load());
  private readonly lastAddedSig = signal<LeaderboardEntry | null>(null);

  readonly entries = this.entriesSig.asReadonly();
  readonly lastAdded = this.lastAddedSig.asReadonly();

  qualifies(score: number): boolean {
    const current = this.entriesSig();
    if (current.length < MAX_ENTRIES) return true;
    return score > current[current.length - 1].score;
  }

  addEntry(entry: LeaderboardEntry): void {
    const updated = sortAndTrim([...this.entriesSig(), entry]);
    this.entriesSig.set(updated);
    this.lastAddedSig.set(entry);
    this.save(updated);
  }

  private load(): LeaderboardEntry[] {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      } catch {
        /* fall through to reseed on corrupt data */
      }
    }
    const seeded = sortAndTrim(MOCK_ENTRIES.slice());
    this.save(seeded);
    return seeded;
  }

  private save(entries: LeaderboardEntry[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }
}
