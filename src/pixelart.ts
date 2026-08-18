export type Bitmap = string[];

// Classic 11x8 invader, two frames for a marching animation.
export const INVADER_FRAME_A: Bitmap = [
  "00100000100",
  "00010001000",
  "00111111100",
  "01101110110",
  "11111111111",
  "10111111101",
  "10100000101",
  "00011011000",
];

export const INVADER_FRAME_B: Bitmap = [
  "00100000100",
  "10010001001",
  "10111111101",
  "10101110101",
  "11111111111",
  "00111111100",
  "01000000010",
  "10100000101",
];

export function renderPixelArt(bitmap: Bitmap, pixelSize = 4): HTMLElement {
  const wrap = document.createElement("div");
  wrap.className = "pixel-art";
  const width = bitmap[0].length;
  const height = bitmap.length;
  wrap.style.width = `${pixelSize}px`;
  wrap.style.height = `${pixelSize}px`;

  const shadows: string[] = [];
  bitmap.forEach((row, y) => {
    [...row].forEach((cell, x) => {
      if (cell === "1") {
        shadows.push(`${x * pixelSize}px ${y * pixelSize}px 0 currentColor`);
      }
    });
  });
  wrap.style.boxShadow = shadows.join(", ");
  wrap.style.setProperty("--pa-w", `${width * pixelSize}px`);
  wrap.style.setProperty("--pa-h", `${height * pixelSize}px`);
  return wrap;
}

export function swapPixelArt(el: HTMLElement, bitmap: Bitmap, pixelSize = 4): void {
  const shadows: string[] = [];
  bitmap.forEach((row, y) => {
    [...row].forEach((cell, x) => {
      if (cell === "1") {
        shadows.push(`${x * pixelSize}px ${y * pixelSize}px 0 currentColor`);
      }
    });
  });
  el.style.boxShadow = shadows.join(", ");
}
