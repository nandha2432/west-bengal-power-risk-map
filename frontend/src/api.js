const BASE = import.meta.env.VITE_API_BASE || '';

export const CATEGORIES = ['Very High', 'High', 'Medium', 'Low', 'Insufficient data'];
export const COLORS = { 'Very High': '#dc2626', High: '#f97316', Medium: '#eab308', Low: '#16a34a', 'Insufficient data': '#64748b' };

export const show = (v, unit = '', digits) =>
  v === null || v === undefined || v === '' ? 'Not available'
    : `${digits === undefined ? v : Number(v).toFixed(digits)}${unit}`;

async function getFeatures(path, type) {
  const res = await fetch(`${BASE}/api/map/${path}`);
  if (!res.ok) throw new Error(`The server returned ${res.status} for /api/map/${path}`);
  const json = await res.json();
  return json.features.map((f) => {
    const p = f.properties;
    const id = type === 'line' ? p.fid : p.osm_id;
    const name = type === 'line' ? `Line segment ${p.fid}` : p.name || `Substation ${p.osm_id}`;
    return { key: `${type}-${id}`, type, name, category: p.category || 'Insufficient data', p, feature: f };
  });
}

export async function loadAssets() {
  const [subs, lines] = await Promise.all([
    getFeatures('substations', 'substation'),
    getFeatures('transmission-lines', 'line'),
  ]);
  return { subs, lines };
}
