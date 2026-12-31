import { COLORS, show } from './api.js';

export default function Details({ asset, onZoom, onClose }) {
  const { p, type } = asset;
  const rows = type === 'line'
    ? [['FID', show(p.fid)], ['OSM ID', show(p.osm_id)], ['Voltage tag', show(p.voltage_tag)], ['Length', show(p.length_km, ' km')],
       ['Median elevation', show(p.elev_median_m, ' m', 1)], ['Data status', show(p.data_status)]]
    : [['OSM ID', show(p.osm_id)], ['Voltage', show(p.voltage_kv, ' kV')], ['Elevation', show(p.elevation_m, ' m', 1)],
       ['Verification', show(p.verification_status)], ['Verification flag', show(p.verification_flag)], ['Name source', show(p.name_source)]];
  rows.push(['Water occurrence', show(p.water_pct, '%', 1)], ['Storms (cyclone exposure)', show(p.storms)],
    ['Storms at 34 kt or more', show(p.storms_34kt)], ['Voltage importance', show(p.voltage_importance)],
    ['Importance assumed', show(p.importance_assumed)]);
  const parts = [['Elevation', p.elev_component], ['Water', p.water_component], ['Cyclone', p.cyclone_component]];

  return (
    <aside className="details" key={asset.key} style={{ '--risk': COLORS[asset.category] }}>
      <button className="close" onClick={onClose} aria-label="Close details">×</button>
      <h2>{asset.name}</h2>
      <p className="category">{asset.category}</p>
      <div className="scores">
        {[['Primary', p.primary_score, p.primary_rank], ['Sensitivity', p.sensitivity_score, p.sensitivity_rank]].map(([label, score, rank]) => (
          <div key={label}>
            <span>{label} score</span>
            <div className="gauge">
              <svg viewBox="0 0 80 80" aria-hidden="true">
                <circle cx="40" cy="40" r="34" />
                {score != null && <circle className="value" cx="40" cy="40" r="34" pathLength="100" strokeDasharray={`${score} 100`} />}
              </svg>
              <strong className={score == null ? 'na' : ''}>{show(score)}</strong>
            </div>
            <span>Rank: {show(rank)}</span>
          </div>
        ))}
      </div>
      <h3>Scoring components (0 to 1)</h3>
      {parts.map(([label, v]) => (
        <div className="part" key={label}>
          <span>{label}</span><div className="bar"><i style={{ width: `${(v ?? 0) * 100}%` }} /></div><b>{show(v)}</b>
        </div>
      ))}
      <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <button className="primary" onClick={onZoom}>Zoom to asset</button>
    </aside>
  );
}
