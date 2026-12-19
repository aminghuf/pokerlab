import { evaluate, categoryOf } from './evaluator.js';
import { rangeCombos, ALL_CLASSES } from './ranges.js';

export interface EquityResult {
  win: number; tie: number; lose: number; equity: number; iterations: number; heroMadeHand?: string;
}

/** Monte Carlo equity of `hero` vs a villain range ("random" = any two cards) given a partial board. */
export function equity(
  hero: [number, number],
  villain: string,
  board: number[] = [],
  iterations = 20000,
  rng: () => number = Math.random,
): EquityResult {
  if (board.length > 5) throw new Error('Board has more than 5 cards');
  const dead = new Set<number>([...hero, ...board]);
  const combos = rangeCombos(villain.trim().toLowerCase() === 'random' ? new Set(ALL_CLASSES) : villain, dead);
  if (!combos.length) throw new Error('Villain range has no valid combos');

  const deck: number[] = [];
  for (let c = 0; c < 52; c++) if (!dead.has(c)) deck.push(c);
  const need = 5 - board.length;

  let win = 0, tie = 0, lose = 0;
  for (let i = 0; i < iterations; i++) {
    const v = combos[Math.floor(rng() * combos.length)];
    const drawn: number[] = [];
    while (drawn.length < need) {
      const c = deck[Math.floor(rng() * deck.length)];
      if (c === v[0] || c === v[1] || drawn.includes(c)) continue;
      drawn.push(c);
    }
    const full = [...board, ...drawn];
    const h = evaluate([...hero, ...full]);
    const o = evaluate([...v, ...full]);
    if (h > o) win++; else if (h === o) tie++; else lose++;
  }
  const n = iterations;
  const res: EquityResult = { win: win / n, tie: tie / n, lose: lose / n, equity: (win + tie / 2) / n, iterations: n };
  if (board.length >= 3) res.heroMadeHand = categoryOf(evaluate([...hero, ...board]));
  return res;
}
