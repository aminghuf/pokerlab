import { rankOf, suitOf } from './cards.js';

export const CATEGORIES = [
  'High card', 'Pair', 'Two pair', 'Three of a kind', 'Straight',
  'Flush', 'Full house', 'Four of a kind', 'Straight flush',
] as const;

const B = 13;
const POW = [B ** 4, B ** 3, B ** 2, B, 1];

function eval5(cards: number[]): number {
  const ranks = cards.map(rankOf);
  const flush = cards.every((c) => suitOf(c) === suitOf(cards[0]));
  const counts = new Array(13).fill(0);
  for (const r of ranks) counts[r]++;
  // groups sorted by count desc, then rank desc
  const groups: [number, number][] = [];
  for (let r = 12; r >= 0; r--) if (counts[r]) groups.push([counts[r], r]);
  groups.sort((a, b) => b[0] - a[0] || b[1] - a[1]);

  let straightHigh = -1;
  if (groups.length === 5) {
    const hi = groups[0][1], lo = groups[4][1];
    if (hi - lo === 4) straightHigh = hi;
    else if (hi === 12 && groups[1][1] === 3 && lo === 0) straightHigh = 3; // wheel
  }

  let cat: number;
  let tb: number[];
  if (straightHigh >= 0 && flush) { cat = 8; tb = [straightHigh]; }
  else if (groups[0][0] === 4) { cat = 7; tb = groups.map((g) => g[1]); }
  else if (groups[0][0] === 3 && groups[1]?.[0] === 2) { cat = 6; tb = groups.map((g) => g[1]); }
  else if (flush) { cat = 5; tb = groups.map((g) => g[1]); }
  else if (straightHigh >= 0) { cat = 4; tb = [straightHigh]; }
  else if (groups[0][0] === 3) { cat = 3; tb = groups.map((g) => g[1]); }
  else if (groups[0][0] === 2 && groups[1][0] === 2) { cat = 2; tb = groups.map((g) => g[1]); }
  else if (groups[0][0] === 2) { cat = 1; tb = groups.map((g) => g[1]); }
  else { cat = 0; tb = groups.map((g) => g[1]); }

  let score = cat * B ** 5;
  for (let i = 0; i < tb.length; i++) score += tb[i] * POW[i];
  return score;
}

/** Best 5-card score from 5–7 cards. Higher is better. */
export function evaluate(cards: number[]): number {
  const n = cards.length;
  if (n < 5 || n > 7) throw new Error('evaluate needs 5–7 cards');
  if (n === 5) return eval5(cards);
  let best = -1;
  const pick = new Array<number>(5);
  const rec = (start: number, k: number) => {
    if (k === 5) { const s = eval5(pick); if (s > best) best = s; return; }
    for (let i = start; i <= n - (5 - k); i++) { pick[k] = cards[i]; rec(i + 1, k + 1); }
  };
  rec(0, 0);
  return best;
}

export const categoryOf = (score: number) => CATEGORIES[Math.floor(score / B ** 5)];
