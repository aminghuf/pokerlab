import { useEffect, useState } from 'react';
import { api } from './api';
import { Card } from './Cards';

const POS = ['UTG', 'HJ', 'CO', 'BTN', 'SB'];

export function Trainer() {
  const [pos, setPos] = useState('');
  const [spot, setSpot] = useState<any>(null);
  const [fb, setFb] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [grid, setGrid] = useState<any[] | null>(null);

  const next = async () => {
    setFb(null);
    setSpot(await api('/api/trainer/spot' + (pos ? `?position=${pos}` : '')));
    setStats(await api('/api/trainer/stats'));
  };
  useEffect(() => { next(); }, [pos]);

  const answer = async (action: 'raise' | 'fold') => {
    setFb(await api('/api/trainer/answer', { position: spot.position, handClass: spot.handClass, action }));
    setStats(await api('/api/trainer/stats'));
    setGrid((await api(`/api/trainer/chart/${spot.position}`)).grid);
  };

  return (
    <section>
      <h2>Preflop range trainer</h2>
      <p className="muted">6-max, 100bb, raise-first-in. Charts are simplified study approximations, not solver output.</p>
      <div className="row">
        <label>Position <select value={pos} onChange={(e) => setPos(e.target.value)}>
          <option value="">Mixed</option>{POS.map((p) => <option key={p}>{p}</option>)}</select></label>
        {stats && <span>Accuracy: {stats.accuracy === null ? '–' : Math.round(stats.accuracy * 100) + '%'} ({stats.correct}✓ {stats.wrong}✗)</span>}
      </div>
      {spot && (
        <div className="table">
          <div>{spot.prompt}</div>
          <div className="hand">{spot.hand.map((c: string) => <Card key={c} c={c} />)}</div>
          {!fb ? (
            <div className="row"><button className="primary" onClick={() => answer('raise')}>Raise</button><button onClick={() => answer('fold')}>Fold</button></div>
          ) : (
            <>
              <p className={fb.correct ? 'ok' : 'bad'}>{fb.correct ? 'Correct!' : 'Not quite.'} {spot.handClass} is a <b>{fb.correctAction}</b> from {spot.position}.</p>
              <button className="primary" onClick={next}>Next hand</button>
            </>
          )}
        </div>
      )}
      {fb && grid && (
        <div>
          <p className="muted">{spot.position} opening range</p>
          <div className="chart">{grid.map((g) => <div key={g.hand} className={(g.open ? 'open ' : '') + (g.hand === spot.handClass ? 'cur' : '')}>{g.hand}</div>)}</div>
        </div>
      )}
    </section>
  );
}
