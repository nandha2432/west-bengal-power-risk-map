import { useState } from 'react';
import { CATEGORIES, COLORS, show } from './api.js';

const count = (list, f) => list.filter(f).length;

export function Overview({ data, time, onRefresh, onOpen, onIsolate, onPreview }) {
  const groups = [['Substations', data.subs, 'substation'], ['Transmission lines', data.lines, 'line']];
  const top = [...data.subs, ...data.lines].filter((a) => a.p.primary_score != null)
    .sort((a, b) => b.p.primary_score - a.p.primary_score).slice(0, 10);
  const quality = [
    ['Line segments unscored', count(data.lines, (a) => a.category === 'Insufficient data')],
    ['Lines without a voltage tag', count(data.lines, (a) => !a.p.voltage_tag)],
    ['Lines with assumed importance', count(data.lines, (a) => a.p.importance_assumed === 'yes')],
  ];
  return (<>
    <h2>Exposure overview</h2>
    <p className="note">{(data.subs.length + data.lines.length).toLocaleString()} assets. Fetched {time.toLocaleTimeString()}. <button onClick={onRefresh}>Refresh</button></p>
    {groups.map(([label, list, type]) => {
      const max = Math.max(...CATEGORIES.map((c) => count(list, (a) => a.category === c)), 1);
      return (<div key={type}>
        <h3>{label}: {list.length.toLocaleString()}</h3>
        {CATEGORIES.map((c) => {
          const n = count(list, (a) => a.category === c);
          return (<button className="chart" key={c} onClick={() => onIsolate(type, c)}>
            <span>{c}</span><i><em style={{ width: `${(n / max) * 100}%`, background: COLORS[c] }} /></i><b>{n}</b>
          </button>);
        })}
      </div>);
    })}
    <h3>Top 10 highest-risk assets</h3>
    <ol>{top.map((a) => (<li key={a.key}><button onClick={() => onOpen(a)} onMouseEnter={() => onPreview(a)} onMouseLeave={() => onPreview(null)}>
      <span>{a.name}</span><b style={{ color: COLORS[a.category] }}>{a.p.primary_score}</b></button></li>))}</ol>
    <h3>Data quality</h3>
    <dl>{quality.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
  </>);
}

const COLUMNS = [
  ['Asset', (a) => a.name], ['Category', (a) => a.category], ['Voltage', (a) => a.p.voltage_tag ?? a.p.voltage_kv],
  ['Primary', (a) => a.p.primary_score], ['Rank', (a) => a.p.primary_rank],
  ['Sensitivity', (a) => a.p.sensitivity_score], ['Sens. rank', (a) => a.p.sensitivity_rank],
  ['Elevation', (a) => a.p.elev_component], ['Water', (a) => a.p.water_component], ['Cyclone', (a) => a.p.cyclone_component],
];

export function Tables({ assets, filters, onToggle, onOpen }) {
  const [type, setType] = useState('substation');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState([3, -1]);
  const [page, setPage] = useState(0);
  const get = COLUMNS[sort[0]][1];
  const rows = assets.filter((a) => a.type === type && `${a.name} ${a.p.osm_id} ${a.p.fid} ${a.p.voltage_tag}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => {
      const x = get(a), y = get(b);
      if (x == null || y == null) return (x == null) - (y == null); // missing values always last
      return String(x).localeCompare(String(y), undefined, { numeric: true }) * sort[1];
    });
  const pages = Math.max(1, Math.ceil(rows.length / 15));
  const at = Math.min(page, pages - 1);
  return (<>
    <h2>Asset tables</h2>
    <div className="tools">
      {[['substation', 'Substations'], ['line', 'Transmission lines']].map(([k, l]) => <button key={k} className={type === k ? 'on' : ''} onClick={() => { setType(k); setPage(0); }}>{l}</button>)}
      <input value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="Search this table" aria-label="Search this table" />
      {CATEGORIES.map((c) => <button key={c} className={filters.cats.includes(c) ? 'on' : ''} onClick={() => onToggle(c)}>{c}</button>)}
    </div>
    <div className="scroll"><table>
      <thead><tr>{COLUMNS.map(([label], i) => (<th key={label}><button onClick={() => setSort([i, sort[0] === i ? -sort[1] : 1])}>
        {label}{sort[0] === i ? (sort[1] > 0 ? ' ▲' : ' ▼') : ''}</button></th>))}</tr></thead>
      <tbody key={`${type}-${at}`}>{rows.slice(at * 15, at * 15 + 15).map((a) => (<tr key={a.key} onClick={() => onOpen(a)}>
        {COLUMNS.map(([label, f], i) => <td key={label}>{i === 0 ? <button>{f(a)}</button> : i === 1 ? <span style={{ color: COLORS[a.category] }}>● {a.category}</span> : show(f(a))}</td>)}
      </tr>))}</tbody>
    </table></div>
    <div className="tools"><button disabled={!at} onClick={() => setPage(at - 1)}>Previous</button><span>Page {at + 1} of {pages}, {rows.length} assets</span><button disabled={at >= pages - 1} onClick={() => setPage(at + 1)}>Next</button></div>
  </>);
}

export function Method({ data }) {
  const all = data ? [...data.subs, ...data.lines] : [];
  return (<>
    <h2>Methodology</h2>
    <h3>Primary score</h3>
    <p>100 × (25% elevation + 25% water + 50% cyclone). Each component runs from 0 to 1.</p>
    <h3>Sensitivity comparison</h3>
    <p>35% elevation, 35% water, 30% cyclone. It shows whether an asset’s rank depends heavily on the cyclone weighting.</p>
    <h3>Risk categories</h3>
    <p>The API gives each asset a category but not the official cut-off values. These are the score ranges seen in the current data.</p>
    <dl>{CATEGORIES.slice(0, 4).map((c) => {
      const s = all.filter((a) => a.category === c && a.p.primary_score != null).map((a) => a.p.primary_score);
      return <div key={c}><dt style={{ color: COLORS[c] }}>{c}</dt><dd>{s.length ? `${Math.min(...s)} to ${Math.max(...s)}` : 'No assets'}</dd></div>;
    })}</dl>
    <h3>Data sources</h3>
    <p>Asset records carry OpenStreetMap IDs. The basemap is OpenStreetMap. The names and versions of the elevation, water and cyclone datasets are not included in the API data.</p>
    <h3>Limitations</h3>
    <p>{data ? data.lines.filter((a) => a.category === 'Insufficient data').length : 'Some'} line segments have insufficient data and are unscored. They are shown in grey and never treated as Low.</p>
    <p className="alert">These are preliminary, uncalibrated screening scores. They are not flood or damage probabilities, or predictions of actual damage.</p>
  </>);
}
