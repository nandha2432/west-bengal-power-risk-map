import { useEffect, useRef, useState } from 'react';
import Scene3D from './Scene3D.jsx';
import { CATEGORIES, COLORS } from './api.js';
import { CountUp } from './fx.jsx';

const FACTORS = [
  ['Elevation', 'How low the asset sits.', 0.25, 0.35],
  ['Water', 'How often surface water is observed there.', 0.25, 0.35],
  ['Cyclone', 'Exposure to historical storms.', 0.5, 0.3],
];

export default function Landing({ data, error, onRetry, onEnter }) {
  const [progress, setProgress] = useState(0);
  const [replay, setReplay] = useState(0);
  const [three, setThree] = useState(true);
  const root = useRef(null);
  const stage = useRef(null);
  const chapter = Math.min(4, Math.floor(progress * 5));
  const cat = CATEGORIES[chapter - 1];
  const tally = (list) => list?.filter((a) => a.category === cat).length ?? 0;
  const onScroll = () => {
    const box = stage.current;
    setProgress(Math.min(1, Math.max(0, root.current.scrollTop / (box.offsetHeight - root.current.clientHeight))));
  };
  useEffect(() => {
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle('seen', e.isIntersecting)), { threshold: 0.2 });
    root.current.querySelectorAll('.reveal').forEach((n) => seen.observe(n));
    return () => seen.disconnect();
  }, []);
  const [vals, setVals] = useState([0.5, 0.5, 0.5]);
  const [sens, setSens] = useState(false);
  const score = 100 * FACTORS.reduce((sum, f, i) => sum + f[sens ? 3 : 2] * vals[i], 0);

  return (
    <div className="landing" ref={root} onScroll={onScroll}>
      <div className="aurora" aria-hidden="true"><i /><i /><i /></div>
      <section className="stage" ref={stage}>
        <div className="pin">
          <Scene3D key={replay} data={data} progress={progress} chapter={chapter} three={three} />
          <div className="mode">{[false, true].map((v) => <button key={String(v)} className={three === v ? 'on' : ''} aria-pressed={three === v} onClick={() => setThree(v)}>{v ? '3D' : '2D'}</button>)}</div>
          <div className="intro" key={chapter}>
            <p className="presents"><b>Trinav SpaceTech LLP</b> presents</p>
            {chapter === 0 ? (<>
              <h1>West Bengal’s power grid, seen through flood and cyclone risk</h1>
              <p>A screening of substations and transmission lines showing which assets deserve a closer look first. Scroll to walk through each risk level.</p>
            </>) : (<>
              <h1 style={{ color: COLORS[cat] }}>{cat} risk</h1>
              <div className="stats">
                <div><strong><CountUp value={tally(data?.subs)} /></strong>substations</div>
                <div><strong><CountUp value={tally(data?.lines)} /></strong>line segments</div>
              </div>
            </>)}
            <div className="cta">
              <button className="go" onClick={onEnter} disabled={!data}>Explore GIS</button>
              {chapter === 0 && <button onClick={() => setReplay(replay + 1)}>Replay the drop</button>}
            </div>
            {!data && !error && <p role="status">Loading the grid…</p>}
            {error && <p role="alert">Could not load the data. {error}. Check that the backend is running. <button onClick={onRetry}>Try again</button></p>}
          </div>
          <div className="rail" aria-hidden="true">{[0, 1, 2, 3, 4].map((n) => <i key={n} className={n === chapter ? 'on' : ''} />)}</div>
        </div>
      </section>

      <section className="mixer reveal">
        <div>
          <h2>Three signals make one score</h2>
          <p>Drag the sliders to see how each factor moves the screening score.</p>
          {FACTORS.map(([name, text, a, b], i) => (
            <label key={name}>
              <span><b>{name}</b> {Math.round((sens ? b : a) * 100)}% weight. {text}</span>
              <input type="range" min="0" max="1" step="0.01" value={vals[i]} aria-label={`${name} component`}
                onChange={(e) => setVals(vals.map((v, j) => (j === i ? +e.target.value : v)))} />
            </label>
          ))}
          <button onClick={() => setSens(!sens)}>{sens ? 'Switch to primary weights' : 'Switch to sensitivity weights'}</button>
        </div>
        <div className="dial" style={{ '--p': score }}><div><strong>{score.toFixed(1)}</strong>{sens ? 'Sensitivity' : 'Primary'} score</div></div>
      </section>

      <section className="close-out reveal">
        <h2>Find the assets that need attention</h2>
        <p>These are preliminary, uncalibrated screening scores. They are not flood probabilities or predictions of actual damage.</p>
        <button className="go" onClick={onEnter} disabled={!data}>Open the GIS explorer</button>
        <p>© 2026 Trinav SpaceTech LLP. Boundary: udit-001/india-maps-data.</p>
      </section>
    </div>
  );
}
