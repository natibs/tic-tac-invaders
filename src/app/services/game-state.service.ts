import { Injectable, computed, signal } from '@angular/core';
import { Board, GameMode, Mark, WinResult } from '../models/game.model';
import { checkWinner, computerMove, emptyBoard, isDraw } from '../core/game-engine';

const CPU_MOVE_DELAY_MS = 550;

/** Scoped per play session — provide this on the routed play component so each game starts fresh. */
@Injectable()
export class GameStateService {
  readonly humanMark: Mark = 'X';

  private readonly boardSig = signal<Board>(emptyBoard());
  private readonly turnSig = signal<Mark>('X');
  private readonly modeSig = signal<GameMode>('cpu');
  private readonly activeSig = signal(true);
  private readonly winnerSig = signal<WinResult | null>(null);
  private readonly drawSig = signal(false);

  readonly board = this.boardSig.asReadonly();
  readonly turn = this.turnSig.asReadonly();
  readonly mode = this.modeSig.asReadonly();
  readonly active = this.activeSig.asReadonly();
  readonly winner = this.winnerSig.asReadonly();
  readonly draw = this.drawSig.asReadonly();

  readonly cpuThinking = computed(
    () => this.modeSig() === 'cpu' && this.activeSig() && this.turnSig() !== this.humanMark,
  );

  readonly statusText = computed(() => {
    const winner = this.winnerSig();
    const mode = this.modeSig();
    if (winner) {
      if (mode === 'cpu') return winner.mark === this.humanMark ? 'YOU WIN!' : 'CPU WINS!';
      return `PLAYER ${winner.mark === 'X' ? '1' : '2'} WINS!`;
    }
    if (this.drawSig()) return 'DRAW GAME';
    if (this.cpuThinking()) return 'CPU THINKING…';
    if (mode === 'cpu') return 'YOUR TURN';
    return `PLAYER ${this.turnSig() === 'X' ? '1' : '2'} TURN (${this.turnSig()})`;
  });

  start(mode: GameMode): void {
    this.boardSig.set(emptyBoard());
    this.turnSig.set('X');
    this.modeSig.set(mode);
    this.activeSig.set(true);
    this.winnerSig.set(null);
    this.drawSig.set(false);
  }

  playMove(idx: number): void {
    if (!this.canPlay(idx)) return;
    this.place(idx, this.turnSig());
  }

  private canPlay(idx: number): boolean {
    if (!this.activeSig() || this.boardSig()[idx] !== null) return false;
    if (this.modeSig() === 'cpu' && this.turnSig() !== this.humanMark) return false;
    return true;
  }

  private place(idx: number, mark: Mark): void {
    const board = this.boardSig().slice();
    board[idx] = mark;
    this.boardSig.set(board);

    const win = checkWinner(board);
    if (win) {
      this.activeSig.set(false);
      this.winnerSig.set(win);
      return;
    }
    if (isDraw(board)) {
      this.activeSig.set(false);
      this.drawSig.set(true);
      return;
    }

    const nextTurn = mark === 'X' ? 'O' : 'X';
    this.turnSig.set(nextTurn);

    if (this.modeSig() === 'cpu' && nextTurn !== this.humanMark) {
      setTimeout(() => this.playCpuTurn(nextTurn), CPU_MOVE_DELAY_MS);
    }
  }

  private playCpuTurn(cpuMark: Mark): void {
    if (!this.activeSig() || this.turnSig() !== cpuMark) return;
    const idx = computerMove(this.boardSig(), cpuMark);
    this.place(idx, cpuMark);
  }
}
