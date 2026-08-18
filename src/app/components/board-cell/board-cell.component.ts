import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Cell } from '../../models/game.model';

@Component({
  selector: 'app-board-cell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './board-cell.component.html',
  styleUrl: './board-cell.component.scss',
})
export class BoardCellComponent {
  readonly mark = input<Cell>(null);
  readonly disabled = input(false);
  readonly isWinCell = input(false);
  readonly cellClick = output<void>();
}
