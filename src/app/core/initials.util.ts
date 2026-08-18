const A_CODE = 'A'.charCodeAt(0);

export function cycleLetter(current: string, delta: number): string {
  const code = current.charCodeAt(0) - A_CODE;
  const next = (code + delta + 26) % 26;
  return String.fromCharCode(A_CODE + next);
}
