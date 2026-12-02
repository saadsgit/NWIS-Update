/**
 * Headlines can mark one serif-italic accent phrase with asterisks:
 *   'Inspiring minds for a *brighter future*'
 * accentParts() splits that into plain and accent segments for rendering,
 * and plainText() removes the markers for <title>, alt text and aria labels.
 */
export type TextPart = { text: string; accent: boolean };

export function accentParts(value: string): TextPart[] {
  return value
    .split('*')
    .map((text, i) => ({ text, accent: i % 2 === 1 }))
    .filter((part) => part.text.length > 0);
}

export function plainText(value: string): string {
  return value.replaceAll('*', '');
}

/** Initials for avatar monograms: 'Ms. Aisha Al Maimany' -> 'AM'. */
export function initials(name: string): string {
  const words = name
    .replace(/^(mr|mrs|ms|dr|miss)\.?\s+/i, '')
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w));
  const first = words[0]?.[0] ?? '';
  const last = words.length > 1 ? words[words.length - 1][0] : '';
  return (first + last).toUpperCase();
}
