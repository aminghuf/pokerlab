import { describe, expect, it } from 'vitest';
import { LESSONS, starsFor, type Step } from '../src/lessons.js';
import { parseCards } from '../src/poker/cards.js';
import { evaluate } from '../src/poker/evaluator.js';
import { shouldOpen, type Position } from '../src/poker/charts.js';
import { classOf } from '../src/poker/ranges.js';

const cardsOf = (s: Step): string[] => {
  const out: string[] = [];
  const add = (x?: string[]) => x?.forEach((c) => out.push(c));
  const anyS = s as any;
  anyS.show?.forEach((g: any) => add(g.cards));
  anyS.groups?.forEach((g: any) => add(g.cards));
  add(anyS.board); add(anyS.items?.every((i: any) => typeof i === 'string') ? anyS.items : undefined);
  anyS.items?.forEach((i: any) => typeof i === 'object' && add(i.cards));
  anyS.ladder?.forEach((i: any) => add(i.cards));
  return out;
};

describe('lesson content is valid', () => {
  it('unique ids, every lesson has steps', () => {
    expect(new Set(LESSONS.map((l) => l.id)).size).toBe(LESSONS.length);
    for (const l of LESSONS) expect(l.steps.length).toBeGreaterThan(2);
  });

  for (const l of LESSONS) for (const [i, s] of l.steps.entries()) {
    it(`${l.id} #${i + 1} (${s.t})`, () => {
      for (const c of cardsOf(s)) expect(() => parseCards(c), c).not.toThrow();
      if (s.t === 'choice') {
        expect(s.answer).toBeGreaterThanOrEqual(0);
        expect(s.answer).toBeLessThan(s.options.length);
        if (s.groups) expect(s.groups.length).toBe(s.options.length);
        if (s.rank) {
          // The claimed winner must really be the strongest hand.
          const scores = s.groups!.map((g) => evaluate(parseCards(g.cards.join('') + (s.board ?? []).join(''))));
          const best = Math.max(...scores);
          expect(scores.filter((x) => x === best).length).toBe(1);
          expect(scores.indexOf(best)).toBe(s.answer);
        }
        if (s.chart) {
          const hand = s.chart.hand;
          // hand in chart notation; make sure the shown cards match it
          const shown = parseCards(s.show![0].cards.join(''));
          expect(classOf(shown[0], shown[1])).toBe(hand);
          expect(s.options[s.answer].toLowerCase() === 'raise').toBe(shouldOpen(s.chart.position as Position, hand));
        }
      }
      if (s.t === 'pick') {
        for (const a of s.answer) expect(s.items).toContain(a);
        expect(new Set(s.items).size).toBe(s.items.length);
      }
      if (s.t === 'slider') {
        expect(s.answer).toBeGreaterThanOrEqual(s.min);
        expect(s.answer).toBeLessThanOrEqual(s.max);
        if (s.potbar) {
          const need = (s.potbar.bet / (s.potbar.pot + 2 * s.potbar.bet)) * 100;
          expect(Math.abs(need - s.answer)).toBeLessThan(1);
        }
      }
      if (s.t === 'order') {
        // listed strongest first: scores of 5-card examples must strictly decrease
        const sc = s.items.map((it) => evaluate(parseCards(it.cards!.join(''))));
        for (let k = 1; k < sc.length; k++) expect(sc[k - 1]).toBeGreaterThan(sc[k]);
      }
    });
  }

  it('ladder is in strict descending strength', () => {
    const lad = (LESSONS.find((l) => l.id === 'rankings')!.steps[0] as any).ladder as { cards: string[] }[];
    const sc = lad.map((i) => evaluate(parseCards(i.cards.join(''))));
    for (let k = 1; k < sc.length; k++) expect(sc[k - 1]).toBeGreaterThan(sc[k]);
  });

  it('stars', () => { expect([starsFor(0), starsFor(2), starsFor(3)]).toEqual([3, 2, 1]); });
});
