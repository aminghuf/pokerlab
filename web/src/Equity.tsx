import { useState } from 'react';
import { api } from './api';

export function Equity() {
  const [f, setF] = useState({ hand: 'AhKd', board: '', villain: 'QQ+,AKs' });
  const [res, setRes] = useState<any>(null);
  const [err, setErr] = useState('');
  const run = async () => {
    setErr(''); setRes(null);
    try { setRes(await api('/api/equity', f)); } catch (e) { setErr((e as Error).message); }
  };
  const pct = (x: number) => (x * 100).toFixed(1) + '%';
  return (
    <section>
      <h2>Equity calculator</h2>
      <div className="form">
        <label>Your hand<input value={f.hand} onChange={(e) => setF({ ...f, hand: e.target.value })} placeholder="AhKd" /></label>
        <label>Board (0, 3, 4 or 5 cards)<input value={f.board} onChange={(e) => setF({ ...f, board: e.target.value })} placeholder="Qs7c2d" /></label>
        <label>Villain range<input value={f.villain} onChange={(e) => setF({ ...f, villain: e.target.value })} placeholder="random, or 77+,ATs+,KQo" /></label>
        <button className="primary" onClick={run}>Calculate</button>
      </div>
      {err && <p className="bad">{err}</p>}
      {res && (
        <div className="result">
          <div className="big">{pct(res.equity)}</div>
          <div>win {pct(res.win)} · tie {pct(res.tie)} · lose {pct(res.lose)} <span className="muted">({res.iterations.toLocaleString()} simulations)</span></div>
          {res.heroMadeHand && <div>Current hand: {res.heroMadeHand}</div>}
        </div>
      )}
      <p className="muted">Range syntax: <code>AA</code>, <code>AKs</code>, <code>AKo</code>, <code>AK</code> (both), <code>77+</code>, <code>ATs+</code>, <code>A5s-A2s</code>, <code>random</code>.</p>
    </section>
  );
}
