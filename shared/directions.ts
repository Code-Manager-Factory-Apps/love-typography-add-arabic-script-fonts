export const DIRECTIONS = [
  'Straight',
  'Angled',
  'Vertical',
  'Radial',
  'Mirror',
  'Cascade',
  'Free',
] as const;

export type Direction = typeof DIRECTIONS[number];

const ARABIC_SCRIPT_RE = /\p{Script=Arabic}/u;

/** Returns true when text contains any Unicode Arabic-script character. */
export function isArabic(text: string): boolean {
  return ARABIC_SCRIPT_RE.test(text);
}
