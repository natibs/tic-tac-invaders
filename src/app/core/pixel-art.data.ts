export type Bitmap = readonly string[];

// Classic 11x8 invader, two frames for a marching animation.
export const INVADER_FRAME_A: Bitmap = [
  '00100000100',
  '00010001000',
  '00111111100',
  '01101110110',
  '11111111111',
  '10111111101',
  '10100000101',
  '00011011000',
];

export const INVADER_FRAME_B: Bitmap = [
  '00100000100',
  '10010001001',
  '10111111101',
  '10101110101',
  '11111111111',
  '00111111100',
  '01000000010',
  '10100000101',
];
