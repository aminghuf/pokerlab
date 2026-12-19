import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import { getProfile, setProfile } from './api';
import { Lessons } from './Lessons';
import { Trainer } from './Trainer';
import { Equity } from './Equity';
import { Coach } from './Coach';
import './style.css';

const TABS = { Lessons, 'Range trainer': Trainer, Equity, Coach } as const;

function App() {
  const [tab, setTab] = useState<keyof typeof TABS>('Lessons');
  const [name, setName] = useState(getProfile());
  const Page = TABS[tab];
  return (
    <main>
      <header>
        <h1>♠ PokerLab</h1>
        <label className="profile">Profile <input value={name} onChange={(e) => { setName(e.target.value); setProfile(e.target.value); }}
          onBlur={() => location.reload()} /></label>
      </header>
      <nav>{(Object.keys(TABS) as (keyof typeof TABS)[]).map((t) => <button key={t} className={t === tab ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>)}</nav>
      <Page />
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
