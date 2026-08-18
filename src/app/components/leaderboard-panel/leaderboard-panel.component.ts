import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LeaderboardEntry } from '../../models/leaderboard.model';

@Component({
  selector: 'app-leaderboard-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './leaderboard-panel.component.html',
  styleUrl: './leaderboard-panel.component.scss',
})
export class LeaderboardPanelComponent {
  readonly entries = input.required<LeaderboardEntry[]>();
  readonly highlightEntry = input<LeaderboardEntry | null>(null);
}
