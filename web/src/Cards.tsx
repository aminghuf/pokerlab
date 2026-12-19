const SUIT: Record<string, [string, string]> = { c: ['♣', '#1b7f3b'], d: ['♦', '#2563eb'], h: ['♥', '#dc2626'], s: ['♠', '#111827'] };

export function Card({ c, small, state, onClick }: { c: string; small?: boolean; state?: string; onClick?: () => void }) {
  const [sym, color] = SUIT[c[1]];
  const cls = ['card', small && 'sm', state, onClick && 'tap'].filter(Boolean).join(' ');
  return <span className={cls} style={{ color }} onClick={onClick}><b>{c[0] === 'T' ? '10' : c[0]}</b><i>{sym}</i></span>;
}

/** "AhKd" -> two cards; "Ah" -> one card. */
export function Hand({ s, small, state, onClick }: { s: string; small?: boolean; state?: string; onClick?: () => void }) {
  const cards = s.match(/../g) ?? [];
  return <span className={'hand-group' + (onClick ? ' tap' : '') + (state ? ' ' + state : '')} onClick={onClick}>{cards.map((c, i) => <Card key={i} c={c} small={small} />)}</span>;
}

export function Cards({ list, small }: { list: string[]; small?: boolean }) {
  return <div className="cards-row">{list.map((c, i) => <Hand key={i} s={c} small={small} />)}</div>;
}

export function PotBar({ pot, bet }: { pot: number; bet: number }) {
  const total = pot + 2 * bet;
  const w = (x: number) => ({ width: (x / total) * 100 + '%' });
  return (
    <div className="potbar">
      <div className="seg pot" style={w(pot)}>Pot {pot}</div>
      <div className="seg bet" style={w(bet)}>Bet {bet}</div>
      <div className="seg call" style={w(bet)}>You call {bet}</div>
    </div>
  );
}

const SEATS = ['BTN', 'SB', 'BB', 'UTG', 'HJ', 'CO']; // clockwise from the bottom
export function Table({ highlight }: { highlight?: string }) {
  return (
    <div className="felt">
      <span className="felt-label">Action goes clockwise ↻</span>
      {SEATS.map((s, i) => {
        const a = ((90 + i * 60) * Math.PI) / 180;
        return <span key={s} className={'seat' + (s === highlight ? ' hl' : '')} style={{ left: 50 + 42 * Math.cos(a) + '%', top: 50 + 40 * Math.sin(a) + '%' }}>{s}</span>;
      })}
    </div>
  );
}
