import React, { useMemo, useRef } from "react";
import { useSteps, useSize, cx, fmt } from "./hooks";
import { PanelHeader, Pill, Float, IconStructure } from "./ui";

/* ---------- данные: свечи по свингам H → HL → HH → HL → HH ---------- */
function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIVOTS = [
  { i: 0, p: 22 },
  { i: 5, p: 50, label: "H", top: true },
  { i: 9, p: 37, label: "HL" },
  { i: 14, p: 70, label: "HH", top: true },
  { i: 17, p: 57, label: "HL" },
  { i: 22, p: 86, label: "HH", top: true },
];
const KEY = 50; // ключевой уровень — первый хай
const price = (p) => 65420 + p * 60; // KEY → 68,420

function buildCandles() {
  const r = rng(11);
  const out = [];
  let prev = PIVOTS[0].p;
  for (let k = 0; k < PIVOTS.length - 1; k++) {
    const a = PIVOTS[k], b = PIVOTS[k + 1];
    for (let i = a.i; i < b.i; i++) {
      const t = (i + 1 - a.i) / (b.i - a.i);
      const last = i + 1 === b.i;
      const c = last ? b.p - (b.top ? 1.5 : -1.5) : a.p + (b.p - a.p) * t + (r() - 0.5) * 5;
      out.push({ o: prev, c, h: Math.max(prev, c) + r() * 2.5 + 0.6, l: Math.min(prev, c) - r() * 2.5 - 0.6 });
      prev = c;
    }
  }
  PIVOTS.slice(1).forEach((pv) => {
    const cd = out[pv.i - 1];
    if (pv.top) cd.h = pv.p; else cd.l = pv.p;
  });
  return out;
}

const STEP = 0.16; // сек между свечами
// 0 — свечи рисуются · 1 — вывод · 2 — fade-out
const DURATIONS = [4400, 3600];

export default function MarketStructureGraphic({ className }) {
  const ref = useRef(null);
  const plotRef = useRef(null);
  const { step, cycle, inView, started } = useSteps(ref, DURATIONS);
  const { w, h } = useSize(plotRef);
  const candles = useMemo(buildCandles, []);
  const n = candles.length;

  // геометрия в реальных пикселях
  const AXIS = 58, PT = 26, PB = 40;
  const plotW = Math.max(0, w - AXIS);
  const plotH = Math.max(0, h - PT - PB);
  const X = (i) => 8 + (i * (plotW - 16)) / (n - 1);
  const Y = (p) => PT + (1 - (p - 14) / (92 - 14)) * plotH;
  const bw = Math.max(3, Math.min(8, ((plotW - 16) / (n - 1)) * 0.56));

  const piv = PIVOTS.slice(1).map((p) => ({ ...p, x: X(p.i - 1), y: Y(p.p), t: 0.3 + (p.i - 1) * STEP }));
  const zig = [[X(0), Y(PIVOTS[0].p)], ...piv.map((p) => [p.x, p.y])].map((p) => p.join(",")).join(" ");
  const bos = candles.findIndex((c, i) => i > 9 && c.c > KEY);
  const lastC = candles[n - 1].c;
  const endT = 0.3 + n * STEP;

  return (
    <div ref={ref} className={cx("ivx-art ivx-ms", !inView && "is-paused", className)} aria-hidden="true">
      <div className="ivx-panel ivx-panel--fill">
        <PanelHeader
          icon={<IconStructure />}
          title="BTCUSD · 4H"
          sub="Market structure"
          right={<Pill tone={step >= 1 ? "accent" : "busy"}>{step >= 1 ? "Bullish" : "Mapping"}</Pill>}
        />
        <div className="ivx-plot" ref={plotRef}>
          {w > 0 && started && (
            <div className="ivx-plot__layer" key={cycle}>
              <svg width={w} height={h}>
                {[25, 75].map((p) => (
                  <line key={p} x1="0" x2={plotW} y1={Y(p)} y2={Y(p)} className="ivx-gridline" />
                ))}

                <g className="ivx-fade" style={{ animationDelay: `${piv[0].t + 0.2}s` }}>
                  <rect x={piv[0].x} y={Y(KEY) - 8} width={plotW - piv[0].x} height="16" className="ivx-ms__zone" />
                  <line x1={piv[0].x} x2={plotW} y1={Y(KEY)} y2={Y(KEY)} className="ivx-ms__key" />
                </g>

                {candles.map((c, i) => {
                  const up = c.c >= c.o;
                  const top = Y(Math.max(c.o, c.c));
                  return (
                    <g key={i} className={cx("ivx-candle", up ? "is-up" : "is-down")} style={{ animationDelay: `${0.3 + i * STEP}s` }}>
                      <line x1={X(i)} x2={X(i)} y1={Y(c.h)} y2={Y(c.l)} />
                      <rect x={X(i) - bw / 2} y={top} width={bw} height={Math.max(1.5, Y(Math.min(c.o, c.c)) - top)} rx="1.5" />
                    </g>
                  );
                })}

                <polyline points={zig} pathLength="1" className="ivx-ms__zig" style={{ animationDuration: `${n * STEP}s` }} />
                {piv.map((p) => (
                  <circle key={p.i} cx={p.x} cy={p.y} r="3.5" className="ivx-ms__node" style={{ animationDelay: `${p.t + 0.1}s` }} />
                ))}

                <line x1={X(n - 1)} x2={plotW + 6} y1={Y(lastC)} y2={Y(lastC)} className="ivx-ms__last ivx-fade" style={{ animationDelay: `${endT}s` }} />
              </svg>

              {/* текстовые метки — HTML, чтобы текст был чётким */}
              {piv.map((p) => (
                <span key={p.i} className={cx("ivx-label", p.top ? "is-top" : "is-bottom")} style={{ left: p.x, top: p.y, animationDelay: `${p.t + 0.15}s` }}>
                  {p.label}
                </span>
              ))}
              <span className="ivx-label is-top is-accent" style={{ left: X(bos), top: Y(KEY) - 10, animationDelay: `${0.4 + bos * STEP}s` }}>
                BOS
              </span>

              <span className="ivx-axis" style={{ top: Y(75) }}>{fmt(price(75))}</span>
              <span className="ivx-axis" style={{ top: Y(25) }}>{fmt(price(25))}</span>
              <span className="ivx-axis is-accent ivx-fade" style={{ top: Y(KEY), animationDelay: `${piv[0].t + 0.2}s` }}>
                {fmt(price(KEY))}
              </span>
              <span className="ivx-axis is-ink ivx-fade" style={{ top: Y(lastC), animationDelay: `${endT}s` }}>
                {fmt(price(lastC))}
              </span>
            </div>
          )}
        </div>
      </div>

      <Float on={step === 1} icon="up" title="Higher highs, higher lows" sub="Structure holds above 68,420" />
    </div>
  );
}
