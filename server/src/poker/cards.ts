export const RANKS = '23456789TJQKA';
export const SUITS = 'cdhs';

/** Card = rank*4 + suit (rank 0=2 … 12=A, suit 0..3 = c d h s). */
export const rankOf = (c: number) => c >> 2;
export const suitOf = (c: number) => c & 3;

export function parseCard(s: string): number {
  const r = RANKS.indexOf(s[0]?.toUpperCase() ?? '');
  const u = SUITS.indexOf(s[1]?.toLowerCase() ?? '');
  if (r < 0 || u < 0 || s.length !== 2) throw new Error(`Bad card: "${s}"`);
  return r * 4 + u;
}

export function parseCards(str: string): number[] {
  const t = str.replace(/[\s,]/g, '');
  if (t.length % 2) throw new Error(`Bad cards: "${str}"`);
  const out: number[] = [];
  for (let i = 0; i < t.length; i += 2) out.push(parseCard(t.slice(i, i + 2)));
  if (new Set(out).size !== out.length) throw new Error('Duplicate card');
  return out;
}

export const cardStr = (c: number) => RANKS[rankOf(c)] + SUITS[suitOf(c)];
