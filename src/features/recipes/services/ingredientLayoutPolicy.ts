const STACKED_TEXT_SCALE = 1.25;

export function shouldStackIngredients(fontScale: number): boolean {
  return fontScale >= STACKED_TEXT_SCALE;
}
