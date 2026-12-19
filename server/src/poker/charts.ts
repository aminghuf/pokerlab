import { ALL_CLASSES, parseRange } from './ranges.js';

export const POSITIONS = ['UTG', 'HJ', 'CO', 'BTN', 'SB'] as const;
export type Position = (typeof POSITIONS)[number];

/**
 * Simplified 6-max, 100bb raise-first-in (RFI) charts. Approximations of common
 * solver-derived opens for study purposes — not exact solver output.
 */
export const RFI: Record<Position, string> = {
  UTG: '66+,A2s+,KTs+,QTs+,JTs,T9s,98s,AQo+',
  HJ: '55+,A2s+,K9s+,Q9s+,J9s+,T9s,98s,87s,76s,ATo+,KJo+',
  CO: '22+,A2s+,K6s+,Q8s+,J8s+,T8s+,97s+,87s,76s,65s,A8o+,KTo+,QJo',
  BTN: '22+,A2s+,K2s+,Q4s+,J6s+,T6s+,96s+,85s+,75s+,64s+,54s,A2o+,K8o+,Q9o+,J9o+,T9o',
  SB: '22+,A2s+,K4s+,Q6s+,J7s+,T7s+,97s+,86s+,76s,65s,54s,A4o+,K9o+,Q9o+,J9o+,T9o',
};

const parsed = Object.fromEntries(POSITIONS.map((p) => [p, parseRange(RFI[p])])) as Record<Position, Set<string>>;

export const shouldOpen = (pos: Position, cls: string) => parsed[pos].has(cls);
export const chartGrid = (pos: Position) => ALL_CLASSES.map((c) => ({ hand: c, open: parsed[pos].has(c) }));
