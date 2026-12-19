import { useEffect, useMemo, useState } from 'react';
import { api } from './api';
import { Cards, Hand, PotBar, Table } from './Cards';

const stars = (n: number) => '★'.repeat(n) + '☆'.repeat(3 - n);

export function Lessons() {
  const [list, setList] = useState<any[]>([]);
  const [open, setOpen] = useState<any>(null);
  const load = () => api('/api/lessons').then(setList);
  useEffect(() => { load(); }, []);

  if (open) return <Runner lesson={open} onExit={() => { setOpen(null); load(); }} />;

  const levels = ['Level 1 · Basics', 'Level 2 · Thinking', 'Level 3 · Strategy'];
  return (
    <section>
      <h2>Lessons</h2>
      <p className="muted">Tap through short cards. Each one asks you to do something. No reading walls.</p>
      {levels.map((name, i) => (
        <div key={name}>
          <h3>{name}</h3>
          <div className="grid">
            {list.filter((l) => l.level === i + 1).map((l) => (
              <button key={l.id} className="tile" onClick={async () => setOpen(await api(`/api/lessons/${l.id}`))}>
                <span className="big-emoji">{l.emoji}</span>
                <b>{l.title}</b>
                <span>{l.blurb}</span>
                <span className="stars">{stars(l.stars)} · {l.steps} cards</span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

function Runner({ lesson, onExit }: { lesson: any; onExit: () => void }) {
  const [i, setI] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [done, setDone] = useState<number | null>(null);
  const steps = lesson.steps;

  const next = async () => {
    if (i + 1 < steps.length) return setI(i + 1);
    const r = await api(`/api/lessons/${lesson.id}/complete`, { mistakes });
    setDone(r.stars);
  };
  const restart = () => { setI(0); setMistakes(0); setDone(null); };

  return (
    <section className="runner">
      <div className="runner-top">
        <button onClick={onExit}>✕</button>
        <div className="progress"><div style={{ width: ((done !== null ? steps.length : i) / steps.length) * 100 + '%' }} /></div>
        <span className="muted">{lesson.emoji} {lesson.title}</span>
      </div>
      {done !== null ? (
        <div className="stepcard center">
          <div className="big-emoji">🎉</div>
          <h2>Lesson complete!</h2>
          <div className="stars xl">{stars(done)}</div>
          <p>{mistakes === 0 ? 'Perfect, no mistakes!' : `${mistakes} mistake${mistakes > 1 ? 's' : ''}. Try again for 3 stars.`}</p>
          <div className="row" style={{ justifyContent: 'center' }}><button onClick={restart}>Play again</button><button className="primary" onClick={onExit}>Back to lessons</button></div>
        </div>
      ) : (
        <StepView key={i} step={steps[i]} index={i} onWrong={() => setMistakes((m) => m + 1)} onNext={next} last={i + 1 === steps.length} />
      )}
    </section>
  );
}

function shuffle<T>(arr: T[], seed: number): T[] {
  const a = [...arr]; let s = seed * 9301 + 49297;
  for (let k = a.length - 1; k > 0; k--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; }
  if (a.every((x, k) => x === arr[k])) a.reverse();
  return a;
}

function Visuals({ step }: { step: any }) {
  return (
    <>
      {step.table !== undefined && <Table highlight={step.table} />}
      {step.potbar && <PotBar {...step.potbar} />}
      {step.show?.map((g: any, k: number) => (
        <div key={k} className="group"><small>{g.label}</small><Cards list={g.cards} /></div>
      ))}
      {step.ladder && (
        <div className="ladder">
          {step.ladder.map((it: any, k: number) => (
            <div key={k} className="rung"><span className="rank">{k + 1}</span><b>{it.label}</b><Cards list={it.cards} small /></div>
          ))}
        </div>
      )}
    </>
  );
}

function StepView({ step, index, onWrong, onNext, last }: { step: any; index: number; onWrong: () => void; onNext: () => void; last: boolean }) {
  const [fb, setFb] = useState<null | { ok: boolean }>(null);
  const judge = (ok: boolean) => { setFb({ ok }); if (!ok) onWrong(); };

  const body = (() => {
    switch (step.t) {
      case 'info': return <Info step={step} />;
      case 'choice': return <Choice step={step} fb={fb} judge={judge} />;
      case 'pick': return <Pick step={step} fb={fb} judge={judge} />;
      case 'order': return <Order step={step} index={index} fb={fb} judge={judge} />;
      case 'slider': return <Slider step={step} fb={fb} judge={judge} />;
    }
  })();

  return (
    <div className="stepcard">
      {body}
      {step.t === 'info' && <button className="primary wide" onClick={onNext}>{last ? 'Finish' : 'Got it →'}</button>}
      {fb && (
        <div className={'feedback ' + (fb.ok ? 'good' : 'oops')}>
          <b>{fb.ok ? '✅ Correct!' : '❌ Not quite'}</b>
          <p>{step.explain}</p>
          <button className="primary wide" onClick={onNext}>{last ? 'Finish' : 'Continue →'}</button>
        </div>
      )}
    </div>
  );
}

function Info({ step }: { step: any }) {
  return (
    <>
      {step.emoji && <div className="big-emoji">{step.emoji}</div>}
      <h2>{step.title}</h2>
      <p className="lead">{step.text}</p>
      <Visuals step={step} />
    </>
  );
}

function Choice({ step, fb, judge }: any) {
  const [sel, setSel] = useState<number | null>(null);
  const pick = (k: number) => { if (fb) return; setSel(k); judge(k === step.answer); };
  // When groups are shown (two hands to compare), tapping the hand itself is the answer.
  return (
    <>
      <h2>{step.q}</h2>
      <Visuals step={step} />
      {step.board && <div className="group"><small>Shared cards</small><Cards list={step.board} /></div>}
      {step.groups && (
        <div className="versus">
          {step.groups.map((g: any, k: number) => (
            <button key={k} className={'hand-opt ' + (fb ? (k === step.answer ? 'right' : k === sel ? 'wrong' : '') : '')} onClick={() => pick(k)} disabled={!!fb}>
              <small>{g.label}</small><Cards list={g.cards} small={g.cards.length > 2} />
            </button>
          ))}
        </div>
      )}
      {!step.groups && (
        <div className="opts">
          {step.options.map((o: string, k: number) => (
            <button key={k} className={'opt ' + (fb ? (k === step.answer ? 'right' : k === sel ? 'wrong' : '') : '')} onClick={() => pick(k)} disabled={!!fb}>{o}</button>
          ))}
        </div>
      )}
    </>
  );
}

function Pick({ step, fb, judge }: any) {
  const [sel, setSel] = useState<Set<string>>(new Set());
  const toggle = (x: string) => { if (fb) return; const n = new Set(sel); n.has(x) ? n.delete(x) : n.add(x); setSel(n); };
  const check = () => judge(sel.size === step.answer.length && step.answer.every((a: string) => sel.has(a)));
  const items = useMemo(() => shuffle<string>(step.items, step.items.length), [step]);
  return (
    <>
      <h2>{step.q}</h2>
      <Visuals step={step} />
      <div className="pickgrid">
        {items.map((x) => {
          const isAns = step.answer.includes(x);
          const state = fb ? (isAns ? (sel.has(x) ? 'right' : 'missed') : sel.has(x) ? 'wrong' : 'dim') : sel.has(x) ? 'sel' : '';
          return <Hand key={x} s={x} small={step.small || x.length > 2} state={state} onClick={() => toggle(x)} />;
        })}
      </div>
      {!fb && <button className="primary wide" disabled={sel.size === 0} onClick={check}>Check ({sel.size} selected)</button>}
    </>
  );
}

function Order({ step, index, fb, judge }: any) {
  const items = useMemo(() => shuffle<any>(step.items, index + 3), [step, index]);
  const [seq, setSeq] = useState<string[]>([]);
  const correct = step.items.map((x: any) => x.label);
  const add = (l: string) => { if (fb || seq.includes(l)) return; const n = [...seq, l]; setSeq(n); if (n.length === items.length) judge(n.every((x, k) => x === correct[k])); };
  return (
    <>
      <h2>{step.q}</h2>
      <div className="order">
        {items.map((it: any) => {
          const pos = seq.indexOf(it.label);
          const st = fb ? (pos === correct.indexOf(it.label) ? 'right' : 'wrong') : '';
          return (
            <button key={it.label} className={'order-item ' + st + (pos >= 0 ? ' used' : '')} onClick={() => add(it.label)} disabled={!!fb || pos >= 0}>
              <span className="rank">{pos >= 0 ? pos + 1 : '?'}</span><b>{it.label}</b>{it.cards && <Cards list={it.cards} small />}
            </button>
          );
        })}
      </div>
      {!fb && seq.length > 0 && <button onClick={() => setSeq([])}>↺ Start over</button>}
      {fb && !fb.ok && <p className="muted">Correct order: {correct.join(' → ')}</p>}
    </>
  );
}

function Slider({ step, fb, judge }: any) {
  const [v, setV] = useState(Math.round((step.min + step.max) / 2));
  return (
    <>
      <h2>{step.q}</h2>
      <Visuals step={step} />
      <div className="slider">
        <div className="big">{v}{step.unit}</div>
        <input type="range" min={step.min} max={step.max} step={step.step} value={v} disabled={!!fb} onChange={(e) => setV(+e.target.value)} />
        <div className="row between muted"><span>{step.min}{step.unit}</span><span>{step.max}{step.unit}</span></div>
      </div>
      {!fb && <button className="primary wide" onClick={() => judge(Math.abs(v - step.answer) <= step.tolerance)}>Check</button>}
      {fb && <p className="muted">The answer is about {step.answer}{step.unit}.</p>}
    </>
  );
}
