const SUIT: Record<string, [string, string]> = { c: ['♣', '#1b7f3b'], d: ['♦', '#2563eb'], h: ['♥', '#dc2626'], s: ['♠', '#111827'] };
export function Card({ c }: { c: string }) {
  const [sym, color] = SUIT[c[1]];
  return <span className="card" style={{ color }}>{c[0] === 'T' ? '10' : c[0]}{sym}</span>;
}
