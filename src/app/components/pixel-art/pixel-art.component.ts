import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Bitmap } from '../../core/pixel-art.data';

@Component({
  selector: 'app-pixel-art',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '',
  host: {
    class: 'pixelArt',
    '[style.width.px]': 'pixelSize()',
    '[style.height.px]': 'pixelSize()',
    '[style.boxShadow]': 'boxShadow()',
  },
})
export class PixelArtComponent {
  readonly bitmap = input.required<Bitmap>();
  readonly pixelSize = input(4);

  protected readonly boxShadow = computed(() => {
    const size = this.pixelSize();
    const shadows: string[] = [];
    this.bitmap().forEach((row, y) => {
      [...row].forEach((cell, x) => {
        if (cell === '1') shadows.push(`${x * size}px ${y * size}px 0 currentColor`);
      });
    });
    return shadows.join(', ');
  });
}
