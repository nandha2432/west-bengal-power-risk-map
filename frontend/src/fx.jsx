import { useEffect, useState } from 'react';

export function CountUp({ value }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(value); return; }
    let frame, start;
    const tick = (t) => {
      start ??= t;
      const k = Math.min((t - start) / 900, 1);
      setN(Math.round(value * (1 - (1 - k) ** 3)));
      if (k < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return n.toLocaleString();
}
