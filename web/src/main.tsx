import { createRoot } from 'react-dom/client';
import { useEffect, useState } from 'react';

function App() {
  const [status, setStatus] = useState('…');
  useEffect(() => {
    fetch('/api/health').then((r) => r.json()).then(() => setStatus('server online')).catch(() => setStatus('server offline'));
  }, []);
  return (
    <main style={{ fontFamily: 'system-ui', maxWidth: 640, margin: '4rem auto' }}>
      <h1>♠ PokerLab</h1>
      <p>Self-hosted poker trainer. Status: {status}</p>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
