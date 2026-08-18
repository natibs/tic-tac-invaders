import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { GameMode } from '../../models/game.model';
import { LeaderboardService } from '../../services/leaderboard.service';
import { LogoComponent } from '../../components/logo/logo.component';
import { LeaderboardPanelComponent } from '../../components/leaderboard-panel/leaderboard-panel.component';
import { OpponentSelectDialogComponent } from '../../components/opponent-select-dialog/opponent-select-dialog.component';

@Component({
  selector: 'app-welcome',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LogoComponent, LeaderboardPanelComponent, OpponentSelectDialogComponent],
  templateUrl: './welcome.component.html',
  styleUrl: './welcome.component.scss',
})
export class WelcomeComponent {
  private readonly router = inject(Router);
  protected readonly leaderboard = inject(LeaderboardService);

  protected readonly showOpponentSelect = signal(false);

  protected openOpponentSelect(): void {
    this.showOpponentSelect.set(true);
  }

  protected closeOpponentSelect(): void {
    this.showOpponentSelect.set(false);
  }

  protected chooseOpponent(mode: GameMode): void {
    this.showOpponentSelect.set(false);
    this.router.navigate(['/play'], { queryParams: { mode } });
  }
}
