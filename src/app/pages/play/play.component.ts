import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { GameMode, WinResult } from '../../models/game.model';
import { OpponentKind } from '../../models/leaderboard.model';
import { countMoves, scoreForWin } from '../../core/game-engine';
import { GameStateService } from '../../services/game-state.service';
import { LeaderboardService } from '../../services/leaderboard.service';
import { GameBoardComponent } from '../../components/game-board/game-board.component';
import { NameEntryComponent } from '../../components/name-entry/name-entry.component';

type Phase = 'playing' | 'name-entry';

const RESULT_DISPLAY_DELAY_MS = 1400;

interface PendingScore {
  score: number;
  moves: number;
  opponent: OpponentKind;
}

@Component({
  selector: 'app-play',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [GameStateService],
  imports: [GameBoardComponent, NameEntryComponent],
  templateUrl: './play.component.html',
  styleUrl: './play.component.scss',
})
export class PlayComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly leaderboardService = inject(LeaderboardService);
  protected readonly gameState = inject(GameStateService);

  protected readonly phase = signal<Phase>('playing');
  protected readonly pendingScore = signal<PendingScore | null>(null);
  protected readonly isNewHigh = signal(false);

  constructor() {
    const mode = (this.route.snapshot.queryParamMap.get('mode') as GameMode) ?? 'cpu';
    this.gameState.start(mode);

    effect(() => {
      const winner = this.gameState.winner();
      const draw = this.gameState.draw();
      if (!winner && !draw) return;
      this.handleGameOver(winner);
    });
  }

  protected quitToMenu(): void {
    this.router.navigate(['/']);
  }

  protected onInitialsConfirmed(initials: string): void {
    const pending = this.pendingScore();
    if (!pending) return;
    this.leaderboardService.addEntry({
      initials,
      score: pending.score,
      moves: pending.moves,
      opponent: pending.opponent,
      date: new Date().toISOString().slice(0, 10),
    });
    this.router.navigate(['/']);
  }

  private handleGameOver(winner: WinResult | null): void {
    const mode = this.gameState.mode();
    const humanWon = !!winner && (mode === '2p' || winner.mark === this.gameState.humanMark);

    setTimeout(() => {
      if (!humanWon || !winner) {
        this.router.navigate(['/']);
        return;
      }
      const moves = countMoves(this.gameState.board(), winner.mark);
      const score = scoreForWin(moves);
      this.isNewHigh.set(this.leaderboardService.qualifies(score));
      this.pendingScore.set({ score, moves, opponent: mode === 'cpu' ? 'CPU' : '2P' });
      this.phase.set('name-entry');
    }, RESULT_DISPLAY_DELAY_MS);
  }
}
