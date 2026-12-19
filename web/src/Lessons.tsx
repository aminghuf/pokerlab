import { useEffect, useState } from 'react';
import { api } from './api';

export function Lessons() {
  const [list, setList] = useState<any[]>([]);
  const [open, setOpen] = useState<any>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<any>(null);
  const load = () => api('/api/lessons').then(setList);
  useEffect(() => { load(); }, []);

  const start = async (id: string) => { setOpen(await api(`/api/lessons/${id}`)); setAnswers([]); setResult(null); };
  const submit = async () => { setResult(await api(`/api/lessons/${open.id}/submit`, { answers })); load(); };

  if (open) return (
    <section>
      <button onClick={() => setOpen(null)}>← All lessons</button>
      <h2>{open.title}</h2>
      {open.body.map((p: string, i: number) => <p key={i}>{p}</p>)}
      <h3>Quiz</h3>
      {open.quiz.map((q: any, qi: number) => (
        <div key={qi} className="q">
          <b>{q.q}</b>
          {q.options.map((o: string, oi: number) => (
            <label key={oi} className={result ? (result.results[qi].answer === oi ? 'ok' : answers[qi] === oi ? 'bad' : '') : ''}>
              <input type="radio" name={`q${qi}`} disabled={!!result} checked={answers[qi] === oi}
                onChange={() => setAnswers((a) => { const n = [...a]; n[qi] = oi; return n; })} /> {o}
            </label>
          ))}
          {result && <small>{result.results[qi].explain}</small>}
        </div>
      ))}
      {!result
        ? <button className="primary" disabled={answers.filter((a) => a !== undefined).length < open.quiz.length} onClick={submit}>Check answers</button>
        : <p><b>{'★'.repeat(result.stars)}{'☆'.repeat(3 - result.stars)}</b> {Math.round(result.score * 100)}% <button onClick={() => start(open.id)}>Retry</button></p>}
    </section>
  );

  return (
    <section>
      <h2>Lessons</h2>
      {[1, 2, 3].map((lv) => (
        <div key={lv}>
          <h3>{['Basics', 'Math', 'Strategy'][lv - 1]}</h3>
          <div className="grid">
            {list.filter((l) => l.level === lv).map((l) => (
              <button key={l.id} className="tile" onClick={() => start(l.id)}>
                <b>{l.title}</b><span>{'★'.repeat(l.stars)}{'☆'.repeat(3 - l.stars)} · {l.questions} questions</span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
