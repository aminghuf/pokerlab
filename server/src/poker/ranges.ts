import { RANKS } from './cards.js';

const R = (ch: string) => RANKS.indexOf(ch.toUpperCase());

/** Expand a range token like "AA", "77+", "ATs+", "A5s-A2s", "KQo", "AK" into hand classes ("AKs", "77"…). */
export function expandToken(tok: string): string[] {
  const m = tok.match(/^([2-9TJQKA])([2-9TJQKA])([so]?)(\+|-([2-9TJQKA])([2-9TJQKA])([so]?))?$/i);
  if (!m) throw new Error(`Bad range token: "${tok}"`);
  let a = R(m[1]), b = R(m[2]);
  const suf = m[3].toLowerCase();
  if (a < b) [a, b] = [b, a];
  const mk = (hi: number, lo: number): string[] =>
    hi === lo ? [RANKS[hi] + RANKS[lo]]
      : suf ? [RANKS[hi] + RANKS[lo] + suf]
      : [RANKS[hi] + RANKS[lo] + 's', RANKS[hi] + RANKS[lo] + 'o'];
  const out: string[] = [];
  if (!m[4]) return mk(a, b);
  if (m[4] === '+') {
    if (a === b) for (let r = a; r <= 12; r++) out.push(...mk(r, r));
    else for (let lo = b; lo < a; lo++) out.push(...mk(a, lo));
    return out;
  }
  let c = R(m[5]), d = R(m[6]);
  if (c < d) [c, d] = [d, c];
  if (a === b) {
    if (c !== d) throw new Error(`Bad pair range: "${tok}"`);
    for (let r = Math.min(a, c); r <= Math.max(a, c); r++) out.push(...mk(r, r));
  } else {
    if (a !== c) throw new Error(`Range must share the high card: "${tok}"`);
    for (let lo = Math.min(b, d); lo <= Math.max(b, d); lo++) out.push(...mk(a, lo));
  }
  return out;
}

export function parseRange(str: string): Set<string> {
  const set = new Set<string>();
  for (const tok of str.split(/[,\s]+/).filter(Boolean)) for (const h of expandToken(tok)) set.add(h);
  return set;
}

export function comboCount(cls: string): number {
  return cls.length === 2 ? 6 : cls[2] === 's' ? 4 : 12;
}

/** All 169 starting-hand classes, ordered by rank grid (AA top-left). */
export const ALL_CLASSES: string[] = (() => {
  const out: string[] = [];
  for (let hi = 12; hi >= 0; hi--)
    for (let lo = 12; lo >= 0; lo--) {
      if (hi === lo) out.push(RANKS[hi] + RANKS[lo]);
      else if (hi > lo) out.push(RANKS[hi] + RANKS[lo] + 's');
      else out.push(RANKS[lo] + RANKS[hi] + 'o');
    }
  return out;
})();

/** Concrete two-card combos (card ints) of a hand class. */
export function classCombos(cls: string): [number, number][] {
  const r1 = R(cls[0]), r2 = R(cls[1]);
  const out: [number, number][] = [];
  if (cls.length === 2) {
    for (let s1 = 0; s1 < 4; s1++) for (let s2 = s1 + 1; s2 < 4; s2++) out.push([r1 * 4 + s1, r2 * 4 + s2]);
  } else if (cls[2] === 's') {
    for (let s = 0; s < 4; s++) out.push([r1 * 4 + s, r2 * 4 + s]);
  } else {
    for (let s1 = 0; s1 < 4; s1++) for (let s2 = 0; s2 < 4; s2++) if (s1 !== s2) out.push([r1 * 4 + s1, r2 * 4 + s2]);
  }
  return out;
}

export function rangeCombos(range: string | Set<string>, dead: Set<number> = new Set()): [number, number][] {
  const classes = typeof range === 'string' ? parseRange(range) : range;
  const out: [number, number][] = [];
  for (const c of classes) for (const [x, y] of classCombos(c)) if (!dead.has(x) && !dead.has(y)) out.push([x, y]);
  return out;
}

/** Hand class of two concrete cards, e.g. (Ah,Ks) -> "AKo". */
export function classOf(c1: number, c2: number): string {
  let r1 = c1 >> 2, r2 = c2 >> 2;
  const suited = (c1 & 3) === (c2 & 3);
  if (r1 < r2) [r1, r2] = [r2, r1];
  return r1 === r2 ? RANKS[r1] + RANKS[r2] : RANKS[r1] + RANKS[r2] + (suited ? 's' : 'o');
}
