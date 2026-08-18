import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { GameStateService } from '../../services/game-state.service';
import { BoardCellComponent } from '../board-cell/board-cell.component';

@Component({
  selector: 'app-game-board',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BoardCellComponent],
  templateUrl: './game-board.component.html',
  styleUrl: './game-board.component.scss',
})
export class GameBoardComponent {
  protected readonly gameState = inject(GameStateService);

  protected isDisabled(idx: number): boolean {
    const board = this.gameState.board();
    if (!this.gameState.active() || board[idx] !== null) return true;
    return this.gameState.mode() === 'cpu' && this.gameState.turn() !== this.gameState.humanMark;
  }

  protected isWinCell(idx: number): boolean {
    return this.gameState.winner()?.line.includes(idx) ?? false;
  }

  protected onCellClick(idx: number): void {
    this.gameState.playMove(idx);
  }
}
