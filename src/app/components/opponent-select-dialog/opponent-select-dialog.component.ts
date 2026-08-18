import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { GameMode } from '../../models/game.model';

@Component({
  selector: 'app-opponent-select-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './opponent-select-dialog.component.html',
  styleUrl: './opponent-select-dialog.component.scss',
})
export class OpponentSelectDialogComponent {
  readonly modeSelected = output<GameMode>();
  readonly cancelled = output<void>();
}
