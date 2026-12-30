/** How the step screen shares its height. Plain arithmetic, in points. */

/** A scene lower than this is only specks, so the counter stands alone. */
const SMALLEST_SCENE = 64;
/** The words get at least this much before the scene gets any. */
const WORDS = 200;

export type StepSpace = {
  /** What is left for the scene and the words together. */
  free: number;
  width: number;
  /** The words at full length. */
  words: number;
  /** Where the running text starts inside the words, and its line height. */
  textTop: number;
  line: number;
};

/** The scene's share, and air to add above the words. The scene gives up height first; when the words still do not fit they scroll. */
export function shareHeight({ free, width, words, textTop, line }: StepSpace): { scene: number; air: number } {
  // Short words leave the scene the same height on step after step, so the plate stays where the hand expects it.
  const most = Math.min(free * 0.52, width * 0.8);
  const least = Math.min(free * 0.3, free - WORDS);
  let scene = Math.round(Math.min(most, Math.max(least, free - words)));
  if (scene < SMALLEST_SCENE) scene = 0;
  const room = free - scene;
  if (words <= room + 1) return { scene, air: 0 };
  // The footer has to cut through a line, not between two, or the cut looks like the end of the step.
  const cut = ((room - textTop) / line) % 1;
  const move = room - textTop < line ? 0 : cut > 0.75 ? cut - 0.6 : cut < 0.3 ? cut + 0.4 : 0;
  const extra = Math.round(move * line);
  return scene ? { scene: scene + extra, air: 0 } : { scene, air: extra };
}
/** Below this height nothing is drawn. */
export const drawsScene = (scene: number): boolean => scene >= SMALLEST_SCENE;
