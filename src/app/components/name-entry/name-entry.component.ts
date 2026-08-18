import { ChangeDetectionStrategy, Component, HostListener, input, output, signal } from '@angular/core';
import { cycleLetter } from '../../core/initials.util';

@Component({
  selector: 'app-name-entry',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './name-entry.component.html',
  styleUrl: './name-entry.component.scss',
})
export class NameEntryComponent {
  readonly score = input.required<number>();
  readonly moves = input.required<number>();
  readonly isNewHigh = input(false);
  readonly confirmed = output<string>();

  protected readonly initials = signal(['A', 'A', 'A']);
  protected readonly cursor = signal(0);

  @HostListener('document:keydown', ['$event'])
  protected onKeydown(e: KeyboardEvent): void {
    if (e.key === 'ArrowUp') {
      this.setLetter(cycleLetter(this.initials()[this.cursor()], 1));
    } else if (e.key === 'ArrowDown') {
      this.setLetter(cycleLetter(this.initials()[this.cursor()], -1));
    } else if (e.key === 'ArrowLeft') {
      this.cursor.update((c) => Math.max(0, c - 1));
    } else if (e.key === 'ArrowRight') {
      this.cursor.update((c) => Math.min(2, c + 1));
    } else if (e.key === 'Enter') {
      this.submit();
    } else if (/^[a-zA-Z]$/.test(e.key)) {
      this.setLetter(e.key.toUpperCase());
      this.cursor.update((c) => Math.min(2, c + 1));
    }
  }

  protected submit(): void {
    this.confirmed.emit(this.initials().join(''));
  }

  private setLetter(letter: string): void {
    this.initials.update((letters) => {
      const next = letters.slice();
      next[this.cursor()] = letter;
      return next;
    });
  }
}
