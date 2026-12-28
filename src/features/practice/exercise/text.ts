import type { CSSProperties } from 'react';

/** «🚗 Көлік дыбыстары» → «Көлік дыбыстары»: titles in the frame carry no emoji. */
export const plainTitle = (title: string) => title.replace(/^[^\p{L}\p{N}«]+/u, '');

/** Splits «🚂 Пойыз» into its picture and name. A bare letter, number or word has no picture. */
export function splitLabel(label: string): { picture?: string; caption: string } {
  const space = label.indexOf(' ');
  if (space < 1) return { caption: label };
  const first = label.slice(0, space);
  // The signs ᐳ and ᐸ count as letters in Unicode, but here they are pictures.
  return /\p{L}/u.test(first) && !/^[ᐳᐸ]$/.test(first) ? { caption: label } : { picture: first, caption: label.slice(space + 1).trim() };
}

/** Columns and rows on a wide screen and rows on a phone, which uses two columns (numbers keep five). */
export function answerColumns(count: number) {
  const columns = count <= 4 ? Math.max(count, 1) : count <= 6 ? 3 : count <= 8 ? 4 : 5;
  return { '--columns': columns, '--rows': Math.ceil(count / columns), '--phone-rows': Math.ceil(count / 2) } as CSSProperties;
}
