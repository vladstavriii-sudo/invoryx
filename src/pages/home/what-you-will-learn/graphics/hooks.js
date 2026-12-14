import { useEffect, useRef, useState } from "react";

/** true, когда элемент виден на экране (анимации ставятся на паузу вне экрана) */
export function useInView(ref, threshold = 0.25) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold]);
  return inView;
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);
  return reduced;
}

/**
 * Зацикленный таймлайн из шагов.
 * durations — длительность каждого шага в мс.
 * Возвращает { step, cycle }; cycle растёт на каждом новом круге —
 * используйте его как key, чтобы перезапустить CSS-анимации.
 * При prefers-reduced-motion показывает финальный кадр (holdStep).
 */
export function useSteps(ref, durations, holdStep = durations.length - 1) {
  const inView = useInView(ref);
  const reduced = useReducedMotion();
  const [s, setS] = useState({ step: 0, cycle: 0 });
  const [started, setStarted] = useState(false);
  useEffect(() => { if (inView || reduced) setStarted(true); }, [inView, reduced]);

  useEffect(() => {
    if (reduced) return;
    if (!inView) return;
    const t = setTimeout(() => {
      setS((p) =>
        p.step + 1 >= durations.length
          ? { step: 0, cycle: p.cycle + 1 }
          : { step: p.step + 1, cycle: p.cycle }
      );
    }, durations[s.step]);
    return () => clearTimeout(t);
  }, [s, inView, reduced, durations]);

  return reduced ? { step: holdStep, cycle: 0, reduced, inView, started: true } : { ...s, reduced, inView, started };
}

/** Плавный счётчик числа к target */
export function useCountUp(target, duration = 900) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    let raf;
    const tick = (now) => {
      const k = Math.min(1, (now - start) / duration);
      const e = 1 - Math.pow(1 - k, 3);
      const val = a + (target - a) * e;
      setV(val);
      from.current = val;
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return v;
}

/** Размер элемента в px — графики рисуются в реальных пикселях, без искажений */
export function useSize(ref) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      setSize({ w: Math.round(width), h: Math.round(height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

/** Плавная кривая через точки (Catmull-Rom → Bezier) */
export function smoothPath(pts) {
  if (pts.length < 2) return "";
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

export const fmt =(n, d = 0) =>
  n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

export const cx = (...a) => a.filter(Boolean).join(" ");
