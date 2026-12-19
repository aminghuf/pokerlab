import { describe, expect, it } from 'vitest';
import { parseCards } from '../src/poker/cards.js';
import { evaluate, categoryOf } from '../src/poker/evaluator.js';
import { expandToken, parseRange, rangeCombos, comboCount } from '../src/poker/ranges.js';
import { equity } from '../src/poker/equity.js';
import { shouldOpen, RFI, POSITIONS } from '../src/poker/charts.js';

const cat = (s: string) => categoryOf(evaluate(parseCards(s)));
const beats = (a: string, b: string) => evaluate(parseCards(a)) > evaluate(parseCards(b));

describe('evaluator', () => {
  it('classifies hands', () => {
    expect(cat('AsKsQsJsTs')).toBe('Straight flush');
    expect(cat('9c9d9h9s2d')).toBe('Four of a kind');
    expect(cat('KcKdKhQsQd')).toBe('Full house');
    expect(cat('2h7h9hJhKh')).toBe('Flush');
    expect(cat('5c6d7h8s9d')).toBe('Straight');
    expect(cat('Ac2d3h4s5d')).toBe('Straight'); // wheel
    expect(cat('2c2d2h9sKd')).toBe('Three of a kind');
    expect(cat('2c2d5h5sKd')).toBe('Two pair');
    expect(cat('2c2d5h8sKd')).toBe('Pair');
    expect(cat('2c4d5h8sKd')).toBe('High card');
  });
  it('orders correctly, including kickers and the wheel', () => {
    expect(beats('5c6d7h8s9d', 'Ac2d3h4s5d')).toBe(true);
    expect(beats('AcKdQh2s3d', 'AcKdJh2s3d')).toBe(true);
    expect(beats('2h7h9hJhKh', '5c6d7h8s9d')).toBe(true);
    expect(beats('KcKdKhQsQd', '2h7h9hJhKh')).toBe(true);
  });
  it('picks best 5 of 7', () => {
    expect(cat('AhKh2h7h9h3c3d')).toBe('Flush');
    expect(cat('AcAdAh2s2d9c9d')).toBe('Full house');
  });
});

describe('ranges', () => {
  it('expands tokens', () => {
    expect(expandToken('AKs')).toEqual(['AKs']);
    expect(expandToken('AK').sort()).toEqual(['AKo', 'AKs']);
    expect(expandToken('QQ+')).toEqual(['QQ', 'KK', 'AA']);
    expect(expandToken('ATs+')).toEqual(['ATs', 'AJs', 'AQs', 'AKs']);
    expect(expandToken('A5s-A2s').sort()).toEqual(['A2s', 'A3s', 'A4s', 'A5s']);
    expect(expandToken('77-99')).toEqual(['77', '88', '99']);
  });
  it('counts combos', () => {
    expect([...parseRange('AA,AKs,AKo')].reduce((n, h) => n + comboCount(h), 0)).toBe(22);
    expect(rangeCombos('AA', new Set([48])).length).toBe(3); // one ace removed → 3 combos
  });
  it('rejects bad tokens', () => {
    expect(() => expandToken('ZZ')).toThrow();
  });
});

describe('equity', () => {
  it('AA vs KK ≈ 82%', () => {
    const r = equity(parseCards('AhAd') as [number, number], 'KK', [], 30000);
    expect(r.equity).toBeGreaterThan(0.8);
    expect(r.equity).toBeLessThan(0.845);
  });
  it('AKo vs random ≈ 65%', () => {
    const r = equity(parseCards('AhKd') as [number, number], 'random', [], 30000);
    expect(r.equity).toBeGreaterThan(0.63);
    expect(r.equity).toBeLessThan(0.67);
  });
  it('made nuts on river has 100%', () => {
    const r = equity(parseCards('AsKs') as [number, number], 'QQ', parseCards('QsJsTs2c3d'), 2000);
    expect(r.equity).toBe(1);
  });
});

describe('charts', () => {
  it('every chart parses and widens toward the button', () => {
    const sizes = POSITIONS.map((p) => parseRange(RFI[p]).size);
    expect(sizes[0]).toBeLessThan(sizes[1]);
    expect(sizes[1]).toBeLessThan(sizes[2]);
    expect(sizes[2]).toBeLessThan(sizes[3]);
  });
  it('sanity', () => {
    expect(shouldOpen('UTG', 'AA')).toBe(true);
    expect(shouldOpen('UTG', '72o')).toBe(false);
    expect(shouldOpen('BTN', 'A2o')).toBe(true);
  });
});
