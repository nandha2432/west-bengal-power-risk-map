import { useEffect, useRef } from 'react';
import { CATEGORIES, COLORS } from './api.js';
import rings from './wbBoundary.json';

const K = Math.cos((24 * Math.PI) / 180);
const flat = ([lon, lat]) => [(lon - 87.85) * K, 24.35 - lat];

// Hand-rolled 3D: an extruded state with assets falling onto it, wave by wave.
export default function Scene3D({ data, progress, chapter, three, explore, selected, onPick }) {
  const ref = useRef(null);
  const live = useRef({});
  live.current = { data, progress, chapter, three, selected, onPick };

  useEffect(() => {
    const cv = ref.current, ctx = cv.getContext('2d');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const shape = rings.map((r) => r.map(flat));
    const stars = Array.from({ length: 170 }, () => [Math.random(), Math.random(), Math.random()]);
    let w, h, frame, begin, yaw, pitch, scale, cx, cy, cached, items = [];

    const view = { yaw: -0.15, zoom: 1 };
    let down = null;
    const P = ([x, y], z = 0) => {
      const xr = x * Math.cos(yaw) - y * Math.sin(yaw), yr = x * Math.sin(yaw) + y * Math.cos(yaw);
      const f = 16 / (16 - yr * Math.sin(pitch));
      return [cx + xr * f * scale, cy + (yr * Math.cos(pitch) - z * (pitch ? Math.sin(pitch) : 0.6)) * f * scale];
    };
    const trace = (pts, z) => pts.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](...P(p, z)));

    function draw(t) {
      const { data, progress, chapter, three, selected } = live.current;
      if (data && data !== cached) {
        cached = data;
        items = [...data.lines, ...data.subs].map((a, i) => {
          const g = a.feature.geometry;
          const dot = a.type === 'line' && a.category === 'Insufficient data';
          return {
            a, delay: 900 + CATEGORIES.indexOf(a.category) * 1400 + ((i * 97) % 800),
            parts: g.type === 'Point' || dot ? null : g.coordinates.map((c) => c.map(flat)),
            at: dot ? flat(g.coordinates[0][0]) : g.type === 'Point' ? flat(g.coordinates) : null,
          };
        });
      }
      begin ??= data ? t : undefined;
      const time = still ? 1e6 : data ? t - begin : 0;
      const wide = w > 800;
      yaw = -0.3 + progress * 0.7;
      pitch = 0.65 + progress * 0.3;
      if (!three) yaw = pitch = 0;
      scale = Math.min((h * (wide ? 0.82 : 0.48)) / 6, (w * (wide ? 0.4 : 0.85)) / 4);
      cx = w * (wide ? 0.69 : 0.5); cy = h * (wide ? 0.52 : 0.72);
      if (explore) {
        yaw = view.yaw; pitch = 0.8;
        scale = Math.min((h * 0.9) / 6, (wide ? (w - 340) * 0.8 : w * 0.9) / 4) * view.zoom;
        cx = wide ? w / 2 + 170 : w / 2; cy = h * (wide ? 0.54 : 0.37);
        if (!wide) scale = Math.min((h * 0.56) / 6, (w * 0.9) / 4) * view.zoom;
      }

      ctx.clearRect(0, 0, w, h);
      stars.forEach(([x, y, s]) => {
        ctx.fillStyle = `rgba(200,215,255,${0.25 + 0.5 * Math.abs(Math.sin(t / 900 + s * 9))})`;
        ctx.fillRect(x * w, (y * h - progress * 200 * s + h) % h, s * 2, s * 2);
      });
      for (let i = three ? 8 : -1; i >= 0; i--) { // slab sides
        ctx.beginPath(); shape.forEach((r) => trace(r, -i * 0.04));
        ctx.strokeStyle = `rgba(224,68,124,${0.75 - i * 0.07})`; ctx.lineWidth = 2; ctx.stroke();
      }
      ctx.beginPath(); shape.forEach((r) => trace(r, 0));
      ctx.fillStyle = 'rgba(36,18,52,.82)'; ctx.fill();
      ctx.shadowColor = '#ffcf5c'; ctx.shadowBlur = 18; ctx.strokeStyle = '#ffcf5c'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.shadowBlur = 0;

      const focus = CATEGORIES[chapter - 1];
      CATEGORIES.forEach((cat) => {
        ctx.strokeStyle = ctx.fillStyle = COLORS[cat];
        ctx.globalAlpha = focus && focus !== cat ? 0.1 : 1;
        const lift = focus === cat ? 0.3 : 0.02;
        const points = [];
        ctx.beginPath();
        items.forEach((it) => {
          if (it.a.category !== cat) return;
          const k = chapter || explore ? 1 : Math.min((time - it.delay) / 900, 1);
          if (k <= 0) return;
          const z = lift + 4 * (1 - k) ** 2;
          if (it.at) points.push([it.at, z, k]);
          else it.parts.forEach((c) => trace(c, z));
        });
        ctx.lineWidth = focus === cat ? 3 : 1.6; ctx.stroke();
        points.forEach(([at, z, k]) => {
          const top = P(at, z + 0.28), foot = P(at, 0);
          ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(...foot); ctx.lineTo(...top); ctx.stroke();
          ctx.beginPath(); ctx.arc(...top, 6, 0, 7); ctx.fill();
          const wave = k < 1 ? 0 : (t / 1500 + at[0]) % 1;
          ctx.globalAlpha *= 1 - wave; ctx.beginPath(); ctx.ellipse(...foot, 4 + wave * 24, (4 + wave * 24) * 0.5, 0, 0, 7); ctx.stroke();
          ctx.globalAlpha = focus && focus !== cat ? 0.1 : 1;
        });
        ctx.globalAlpha = 1;
      });
      const hit = selected && items.find((it) => it.a.key === selected.key);
      if (hit) {
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath();
        if (hit.at) ctx.arc(...P(hit.at, 0.3), 11, 0, 7);
        else hit.parts.forEach((c) => trace(c, 0.05));
        ctx.stroke();
      }
    }
    // nearest asset to a click: distance to its marker or to any of its line segments
    const pick = (x, y) => {
      let best = null, min = 10;
      items.forEach((it) => {
        const paths = it.at ? [[P(it.at, 0.3), P(it.at, 0.3)]] : it.parts.map((c) => c.map((p) => P(p, 0.02)));
        paths.forEach((pts) => {
          for (let i = 1; i < pts.length; i++) {
            const [ax, ay] = pts[i - 1], dx = pts[i][0] - ax, dy = pts[i][1] - ay;
            const u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
            const d = Math.hypot(x - ax - u * dx, y - ay - u * dy) - (it.at ? 6 : 0);
            if (d < min) { min = d; best = it.a; }
          }
        });
      });
      if (best) live.current.onPick(best);
    };
    if (explore) {
      const touches = new Map();
      const spread = () => { const [a, b] = [...touches.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
      const zoomBy = (k) => { view.zoom = Math.max(0.6, Math.min(4, view.zoom * k)); };
      cv.onpointerdown = (e) => {
        touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        down = touches.size === 1 ? { x: e.clientX, y: e.clientY, last: e.clientX } : null;
        cv.setPointerCapture(e.pointerId);
      };
      cv.onpointermove = (e) => {
        if (!touches.has(e.pointerId)) return;
        const before = touches.size === 2 ? spread() : 0;
        touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (before) zoomBy(spread() / before);
        else if (down) { view.yaw += (e.clientX - down.last) * 0.005; down.last = e.clientX; }
      };
      cv.onpointerup = cv.onpointercancel = (e) => {
        touches.delete(e.pointerId);
        if (e.type === 'pointerup' && down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8) { const r = cv.getBoundingClientRect(); pick(e.clientX - r.left, e.clientY - r.top); }
        down = null;
      };
      cv.onwheel = (e) => { view.zoom = Math.max(0.6, Math.min(4, view.zoom * (e.deltaY > 0 ? 0.9 : 1.1))); };
    }
    const loop = (t) => { draw(t); frame = requestAnimationFrame(loop); };
    const resize = () => {
      const d = Math.min(devicePixelRatio, 2);
      w = cv.clientWidth; h = cv.clientHeight; cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    // phones can change the layout after the first paint without a window resize event
    const watch = new ResizeObserver(resize);
    watch.observe(cv);
    resize();
    frame = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(frame); watch.disconnect(); };
  }, []);

  return <canvas ref={ref} role="img" aria-label="3D map of West Bengal with grid assets coloured by risk" />;
}
