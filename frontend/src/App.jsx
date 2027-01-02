import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import MapView from './MapView.jsx';
import Details from './Details.jsx';
import Scene3D from './Scene3D.jsx';
import Landing from './Landing.jsx';
import { Method, Overview, Tables } from './Pages.jsx';
import { CountUp } from './fx.jsx';
import { CATEGORIES, COLORS, loadAssets } from './api.js';

const ALL = { substation: true, line: true, cats: CATEGORIES, voltage: '' };

export default function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [time, setTime] = useState(null);
  const [view, setView] = useState('home');
  const [filters, setFilters] = useState(ALL);
  const [selected, setSelected] = useState(null);
  const [query, setQuery] = useState('');
  const [focus, setFocus] = useState(0);
  const [fit, setFit] = useState(0);
  const [intro, setIntro] = useState(0);
  const [preview, setPreview] = useState(null);
  const [light, setLight] = useState(true);
  const [dim3, setDim3] = useState(false);
  const [sheet, setSheet] = useState(true);
  const mapOpened = useRef(false);
  if (view !== 'home') mapOpened.current = true;
  const [toast, setToast] = useState('');
  const [cursor, setCursor] = useState(0);
  const input = useRef(null);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    const onKey = (e) => {
      if (document.querySelector('.landing')) return;
      if (e.key === '/' && document.activeElement !== input.current) { e.preventDefault(); input.current.focus(); }
      if (e.key === 'Escape') { setSelected(null); setQuery(''); }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  const load = useCallback(() => {
    setError('');
    loadAssets().then((d) => { setData(d); setTime(new Date()); })
      .catch((e) => setError(e.message));
  }, []);
  useEffect(load, [load]);

  const all = useMemo(() => (data ? [...data.subs, ...data.lines] : []), [data]);
  const visible = useMemo(() => all.filter((a) => filters[a.type] && filters.cats.includes(a.category)
    && (a.type !== 'line' || !filters.voltage || a.p.voltage_tag === filters.voltage)), [all, filters]);
  const voltages = useMemo(() => [...new Set(all.map((a) => a.p.voltage_tag).filter(Boolean))]
    .sort((a, b) => parseFloat(a) - parseFloat(b)), [all]);

  const q = query.trim().toLowerCase();
  const results = q ? all.filter((a) => [a.name, a.p.osm_id, a.p.fid, a.p.voltage_tag]
    .some((v) => v && String(v).toLowerCase().includes(q))).slice(0, 8) : [];

  const isolate = (type, c) => {
    setFilters({ ...ALL, substation: type === 'substation', line: type === 'line', cats: [c] });
    setSelected(null); setView('explorer'); setFit((n) => n + 1);
    setToast(`Showing only ${c} ${type === 'line' ? 'lines' : 'substations'}`);
  };
  const keys = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setCursor((n) => Math.min(n + 1, results.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setCursor((n) => Math.max(n - 1, 0)); }
    if (e.key === 'Enter' && results[cursor]) { open(results[cursor]); input.current.blur(); }
  };
  const open = (a) => { setDim3(false); setPreview(null); setSelected(a); setView('explorer'); setQuery(''); setFocus((n) => n + 1); };
  const toggle = (c) => setFilters((f) => ({ ...f, cats: f.cats.includes(c) ? f.cats.filter((x) => x !== c) : [...f.cats, c] }));
  const shown = useMemo(() => ({ subs: visible.filter((a) => a.type === 'substation'), lines: visible.filter((a) => a.type === 'line') }), [visible]);
  const count = (list, c) => list.filter((a) => a.category === c).length;
  const top = (list) => list.filter((a) => a.p.primary_rank != null).sort((a, b) => a.p.primary_rank - b.p.primary_rank).slice(0, 5);

  return (
    <div className="app">
      {view === 'home' && <Landing data={data} error={error} onRetry={load} onEnter={() => { setFilters(ALL); setSelected(null); setDim3(false); setView('explorer'); setIntro((n) => n + 1); }} />}
      <header>
        <button className="brand" onClick={() => setView('home')}>Trinav SpaceTech</button>
        <h1>West Bengal Power Assets Risk Intelligence</h1>
        <nav style={{ '--tab': ['overview', 'explorer', 'tables', 'method'].indexOf(view) }}>
          {['overview', 'explorer', 'tables', 'method'].map((v) => (
            <button key={v} className={view === v ? 'on' : ''} onClick={() => setView(v)}>
              {{ overview: 'Overview', explorer: 'GIS explorer', tables: 'Tables', method: 'Methodology' }[v]}
            </button>
          ))}
        </nav>
        <div className="search">
          <input ref={input} onKeyDown={keys} value={query} onChange={(e) => { setQuery(e.target.value); setCursor(0); }} placeholder="Search assets (press /)" aria-label="Search assets" />
          {q && (
            <ul>
              {results.map((a, i) => (
                <li key={a.key}><button className={i === cursor ? 'at' : ''} onClick={() => open(a)}>
                  <i style={{ background: COLORS[a.category] }} />
                  <span>{a.name}<small>{a.type === 'line' ? 'Transmission line' : 'Substation'}, {a.category}</small></span>
                </button></li>
              ))}
              {!results.length && <li className="empty">No matching assets</li>}
            </ul>
          )}
        </div>
      </header>

      <main>
        {mapOpened.current && <MapView assets={visible} selected={selected} preview={preview} light={light} intro={intro} focus={focus} fit={fit} onSelect={setSelected} />}

        <button className="base" onClick={() => setLight(!light)}>{light ? 'Dark map' : 'Light map'}</button>
        {toast && <div className="toast" role="status">{toast}</div>}

        {view === 'explorer' && dim3 && data && <div className="scene3d"><Scene3D explore three data={shown} progress={0} chapter={0} selected={selected} onPick={setSelected} /></div>}
        {view === 'explorer' && <div className="dims">{[false, true].map((v) => <button key={String(v)} className={dim3 === v ? 'on' : ''} aria-pressed={dim3 === v} onClick={() => setDim3(v)}>{v ? '3D' : '2D'}</button>)}</div>}
        {view === 'explorer' && <ul className="legend" aria-label="Map legend">{CATEGORIES.map((c) => <li key={c}><i style={{ background: COLORS[c] }} />{c}</li>)}</ul>}
        {view === 'explorer' && !selected && <button className={sheet ? 'sheet-toggle' : 'sheet-toggle closed'} onClick={() => setSheet(!sheet)}>{sheet ? 'Hide filters' : 'Show filters'}</button>}
        <section className={`panel ${view}${sheet ? '' : ' closed'}`} key={view}>
          {error && <div className="alert" role="alert">Could not load the data. {error}. Check that the backend is running.<button onClick={load}>Try again</button></div>}
          {!data && !error && <div className="loading" role="status"><i /><i /><i />Loading assets</div>}

          {view === 'overview' && data && <Overview data={data} time={time} onRefresh={() => { load(); setToast('Refreshing data'); }} onOpen={open} onIsolate={isolate} onPreview={setPreview} />}
          {view === 'tables' && data && <Tables assets={visible} filters={filters} onToggle={toggle} onOpen={open} />}

          {view === 'explorer' && data && (<>
            <h2>Map layers</h2>
            <p className="note">Showing {visible.length.toLocaleString()} of {all.length.toLocaleString()} assets</p>
            {[['substation', 'Substations (circles)'], ['line', 'Transmission lines']].map(([k, label]) => (
              <label key={k}><input type="checkbox" checked={filters[k]} onChange={() => setFilters({ ...filters, [k]: !filters[k] })} />{label}</label>
            ))}
            <h3>Risk category</h3>
            {CATEGORIES.map((c) => (
              <label key={c}><input type="checkbox" checked={filters.cats.includes(c)} onChange={() => toggle(c)} />
                <i style={{ background: COLORS[c] }} />{c}<b>{count(all, c)}</b></label>
            ))}
            <h3>Line voltage tag (as recorded)</h3>
            <select value={filters.voltage} onChange={(e) => setFilters({ ...filters, voltage: e.target.value })}>
              <option value="">All voltages</option>
              {voltages.map((v) => <option key={v}>{v}</option>)}
            </select>
            <div className="actions">
              <button onClick={() => { setFilters(ALL); setToast('Filters reset'); }}>Reset filters</button>
              <button onClick={() => setFit((n) => n + 1)}>Fit visible assets</button>
              <button onClick={() => { setFilters({ ...ALL, substation: false, cats: ['Insufficient data'] }); setFit((n) => n + 1); }}>Find unscored lines</button>
            </div>
          </>)}

          {view === 'method' && <Method data={data} />}
        </section>

        {selected && <Details asset={selected} onZoom={() => { setDim3(false); setFocus((n) => n + 1); }} onClose={() => setSelected(null)} />}
      </main>
    </div>
  );
}
