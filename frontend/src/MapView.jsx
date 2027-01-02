import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { CATEGORIES, COLORS, show } from './api.js';
import rings from './wbBoundary.json';

const point = (a, latlng, opts) => L.circleMarker(latlng, opts);
// on phones, keep the map content above the bottom sheet
const pad = (desktop, share) => (innerWidth > 760 ? { padding: desktop }
  : { paddingTopLeft: [20, 100], paddingBottomRight: [20, innerHeight * share] });

export default function MapView({ assets, selected, preview, light, intro, focus, fit, onSelect }) {
  const el = useRef(null);
  const map = useRef(null);
  const layers = useRef({});
  const fitted = useRef(false);
  const latest = useRef(assets);
  latest.current = assets;

  useEffect(() => {
    const m = L.map(el.current, { preferCanvas: true, zoomControl: false }).setView([24, 88], 7);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '© OpenStreetMap contributors',
    }).addTo(m);
    L.control.zoom({ position: 'bottomright' }).addTo(m);
    L.control.scale({ position: 'bottomright', imperial: false }).addTo(m);
    const renderer = L.canvas({ tolerance: 5 });
    const pane = m.createPane('mark');
    pane.style.zIndex = 450;
    pane.style.pointerEvents = 'none';
    const glow = L.svg({ pane: 'mark' });
    m.createPane('border').style.zIndex = 390;
    const state = rings.map((r) => r.map(([x, y]) => [y, x]));
    const svg = L.svg({ pane: 'border', padding: 1 });
    // dim everything outside West Bengal, then outline the state
    L.polygon([[[-85, -180], [-85, 180], [85, 180], [85, -180]], ...state], { renderer: svg, stroke: false, fillColor: '#1b0f2b', fillOpacity: 0.3, interactive: false }).addTo(m);
    L.polyline(state, { renderer: svg, color: '#6d1b5e', weight: 2.5, interactive: false }).addTo(m);
    const readout = L.control({ position: 'bottomright' });
    readout.onAdd = () => {
      const box = L.DomUtil.create('div', 'coords');
      box.textContent = 'Move over the map';
      m.on('mousemove', (e) => { box.textContent = `${e.latlng.lat.toFixed(4)}° N, ${e.latlng.lng.toFixed(4)}° E`; });
      return box;
    };
    readout.addTo(m);
    layers.current = { renderer, glow, data: L.featureGroup().addTo(m), mark: L.featureGroup().addTo(m) };
    map.current = m;
    const watch = new ResizeObserver(() => m.invalidateSize({ animate: false }));
    watch.observe(el.current);
    return () => { watch.disconnect(); m.remove(); fitted.current = false; };
  }, []);

  useEffect(() => {
    const { data, renderer } = layers.current;
    data.clearLayers();
    // lines first, so substations stay clickable on top
    [...assets].sort((a, b) => (a.type === 'line' ? 0 : 1) - (b.type === 'line' ? 0 : 1)).forEach((a) => {
      const color = COLORS[a.category];
      const style = a.type === 'line'
        ? { renderer, color, weight: 2.5, opacity: 0.9 }
        : { renderer, radius: 8, color: '#fff', weight: 2, fillColor: color, fillOpacity: 1 };
      const g = L.geoJSON(a.feature, { ...style, style, pointToLayer: (f, ll) => point(a, ll, style) });
      // unscored segments are only metres long, so give each a visible grey marker
      if (a.type === 'line' && a.category === 'Insufficient data') {
        const [lon, lat] = a.feature.geometry.coordinates[0][0];
        g.addLayer(L.circleMarker([lat, lon], { renderer, radius: 6, color: '#fff', weight: 1.5, fillColor: color, fillOpacity: 1 }));
      }
      const tip = () => {
        const box = document.createElement('div');
        box.textContent = `${a.name}. ${a.category}. Score: ${show(a.p.primary_score)}`;
        return box;
      };
      g.bindTooltip(tip, { sticky: true, direction: 'top', offset: [0, -8] })
        .on('mouseover', () => g.setStyle(a.type === 'line' ? { weight: 6 } : { radius: 12 }))
        .on('mouseout', () => g.setStyle(style))
        .on('click', () => onSelect(a))
        .addTo(data);
    });
    if (!fitted.current && assets.length) {
      map.current.fitBounds(data.getBounds(), { padding: [30, 30] });
      fitted.current = true;
    }
  }, [assets, onSelect]);

  useEffect(() => {
    const { mark, glow } = layers.current;
    mark.clearLayers();
    const a = preview || selected;
    if (!a) return;
    const draw = (extra) => {
      const style = { renderer: glow, pane: 'mark', fill: false, interactive: false, radius: 14, ...extra };
      L.geoJSON(a.feature, { ...style, style, pointToLayer: (f, ll) => point(a, ll, style) }).addTo(mark);
    };
    draw({ color: '#38bdf8', weight: 10, opacity: 0.35, className: a.type === 'line' ? 'halo' : 'ripple' });
    draw({ color: '#e0f7ff', weight: 3, opacity: 1, className: a.type === 'line' ? 'current' : 'ring' });
  }, [selected, preview]);

  useEffect(() => {
    const { mark } = layers.current;
    if (focus && mark.getLayers().length) map.current.flyToBounds(mark.getBounds(), { maxZoom: 14, ...pad([80, 80], 0.5), duration: 0.8 });
  }, [focus]);

  useEffect(() => {
    const { data } = layers.current;
    if (fit && data.getLayers().length) map.current.flyToBounds(data.getBounds(), pad([30, 30], 0.38));
  }, [fit]);

  // toggled by hand so React does not wipe the classes Leaflet adds
  useEffect(() => { el.current.classList.toggle('light', light); }, [light]);

  // world view, zoom into West Bengal, then drop the assets from the sky
  useEffect(() => {
    if (!intro || !latest.current.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const m = map.current;
    const panes = [m.getPane('overlayPane'), m.getPane('mark')];
    const controls = [m.dragging, m.scrollWheelZoom, m.doubleClickZoom, m.touchZoom, m.keyboard];
    const cv = document.createElement('canvas');
    cv.className = 'drop';
    el.current.appendChild(cv);
    let frame, begin, failsafe;
    const border = m.getPane('border');
    const done = () => {
      clearTimeout(failsafe);
      cv.remove();
      border.style.display = '';
      panes.forEach((p) => { p.style.opacity = 1; });
      controls.forEach((c) => c.enable());
    };
    const rain = () => {
      const { x: w, y: h } = m.getSize();
      border.style.display = '';
      cv.width = w; cv.height = h;
      const ctx = cv.getContext('2d');
      const xy = ([lon, lat]) => m.latLngToContainerPoint([lat, lon]);
      const items = latest.current.map((a, i) => {
        const g = a.feature.geometry;
        return {
          color: COLORS[a.category], delay: CATEGORIES.indexOf(a.category) * 650 + ((i * 97) % 700),
          parts: g.type === 'Point' ? null : g.coordinates.map((c) => c.map(xy)),
          at: g.type === 'Point' ? xy(g.coordinates) : null,
        };
      });
      const step = (t) => {
        begin ??= t;
        ctx.clearRect(0, 0, w, h);
        let busy = false;
        items.forEach((it) => {
          const k = Math.min((t - begin - it.delay) / 800, 1);
          if (k < 1) busy = true;
          if (k <= 0) return;
          const up = h * (1 - k * k);
          ctx.strokeStyle = ctx.fillStyle = it.color;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          if (it.at) {
            ctx.arc(it.at.x, it.at.y - up, 8, 0, 7); ctx.fill();
            if (k < 1) { ctx.fillRect(it.at.x - 1, it.at.y - up - 60, 2, 60); }
            else {
              const r = Math.min((t - begin - it.delay - 800) / 20, 34);
              ctx.beginPath(); ctx.arc(it.at.x, it.at.y, 8 + r, 0, 7); ctx.globalAlpha = 1 - r / 34; ctx.stroke(); ctx.globalAlpha = 1;
            }
          } else {
            it.parts.forEach((c) => c.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](p.x, p.y - up)));
            ctx.stroke();
          }
        });
        if (busy) frame = requestAnimationFrame(step); else done();
      };
      frame = requestAnimationFrame(step);
    };
    panes.forEach((p) => { p.style.opacity = 0; });
    controls.forEach((c) => c.disable());
    border.style.display = 'none'; // stretched SVG looks huge mid-zoom
    m.stop();
    m.invalidateSize({ animate: false });
    const phone = innerWidth <= 760;
    // a gentler starting zoom on phones: very large scaling can blank the map there
    m.setView(phone ? [22, 82] : [20, 20], phone ? 4 : 2, { animate: false });
    // if the animation ever stalls, show the finished map anyway
    failsafe = setTimeout(() => {
      cancelAnimationFrame(frame);
      m.off('moveend', rain);
      m.stop();
      m.invalidateSize({ animate: false });
      m.fitBounds(layers.current.data.getBounds(), { ...pad([30, 30], 0.38), animate: false });
      done();
    }, 10000);
    const timer = setTimeout(() => {
      m.once('moveend', rain);
      m.flyToBounds(layers.current.data.getBounds(), { paddingTopLeft: [innerWidth > 760 ? 360 : 20, innerWidth > 760 ? 30 : 100], paddingBottomRight: [20, innerWidth > 760 ? 30 : innerHeight * 0.38], duration: 3.8 });
    }, 700);
    return () => { clearTimeout(timer); cancelAnimationFrame(frame); m.off('moveend', rain); m.stop(); done(); };
  }, [intro]);

  return <div ref={el} className="map" />;
}
