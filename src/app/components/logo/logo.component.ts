import { ChangeDetectionStrategy, Component, OnDestroy, computed, signal } from '@angular/core';
import { INVADER_FRAME_A, INVADER_FRAME_B } from '../../core/pixel-art.data';
import { PixelArtComponent } from '../pixel-art/pixel-art.component';

const FRAME_INTERVAL_MS = 500;

@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PixelArtComponent],
  templateUrl: './logo.component.html',
  styleUrl: './logo.component.scss',
})
export class LogoComponent implements OnDestroy {
  private readonly frameSig = signal(0);
  protected readonly bitmap = computed(() =>
    this.frameSig() === 0 ? INVADER_FRAME_A : INVADER_FRAME_B,
  );

  private readonly intervalId = setInterval(
    () => this.frameSig.update((f) => 1 - f),
    FRAME_INTERVAL_MS,
  );

  ngOnDestroy(): void {
    clearInterval(this.intervalId);
  }
}
