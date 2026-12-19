import { useState } from 'react';
import { api } from './api';

export function Coach() {
  const [f, setF] = useState({ question: 'Should I call here?', hand: 'AhKd', board: 'Qs7c2d', position: 'BTN', villainRange: 'QQ,77,AQs', pot: '100', bet: '50' });
  const [out, setOut] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });
  const ask = async () => {
    setBusy(true); setOut(null);
    try {
      const body: any = { question: f.question, hand: f.hand || undefined, board: f.board || undefined, position: f.position || undefined, villainRange: f.villainRange || undefined };
      if (f.pot && f.bet) { body.pot = +f.pot; body.bet = +f.bet; }
      setOut(await api('/api/coach', body));
    } catch (e) { setOut({ error: (e as Error).message }); }
    setBusy(false);
  };
  return (
    <section>
      <h2>AI coach</h2>
      <p className="muted">The app computes equity, pot odds and charts; the coach (DeepSeek) only explains them. For study and hand review, not live play.</p>
      <div className="form">
        <label>Question<input value={f.question} onChange={set('question')} /></label>
        <label>Hand<input value={f.hand} onChange={set('hand')} /></label>
        <label>Board<input value={f.board} onChange={set('board')} /></label>
        <label>Position<select value={f.position} onChange={set('position')}><option value="">–</option>{['UTG', 'HJ', 'CO', 'BTN', 'SB'].map((p) => <option key={p}>{p}</option>)}</select></label>
        <label>Villain range<input value={f.villainRange} onChange={set('villainRange')} /></label>
        <label>Pot (incl. bet)<input value={f.pot} onChange={set('pot')} /></label>
        <label>Bet to call<input value={f.bet} onChange={set('bet')} /></label>
        <button className="primary" disabled={busy} onClick={ask}>{busy ? 'Thinking…' : 'Ask coach'}</button>
      </div>
      {out?.error && <p className="bad">{out.error}</p>}
      {out && !out.error && (
        <div className="result">
          {out.configured === false && <p className="bad">Coach not configured: set <code>DEEPSEEK_API_KEY</code> on the server. The computed facts are still shown.</p>}
          {out.answer && <p style={{ whiteSpace: 'pre-wrap' }}>{out.answer}</p>}
          <details open={!out.answer}><summary>Facts computed by the app</summary><ul>{out.facts.map((x: string, i: number) => <li key={i}>{x}</li>)}</ul></details>
        </div>
      )}
    </section>
  );
}
