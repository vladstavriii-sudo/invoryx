import React, { useEffect, useId, useRef, useState } from "react";
import { cx, useInView, useSize } from "./hooks";
import logo from "../../../../shared/assets/logo.svg";

// Each wave begins at nodes revealed by the preceding waves.
const WAVES = [
  [["hub", "ETH"]],
  [["ETH", "BNB"], ["ETH", "Trend"]],
  [["BNB", "Levels"], ["Trend", "BTC"]],
  [["Levels", "hub"], ["Levels", "SOL"], ["BTC", "Structure"]],
  [["SOL", "Confirmation"], ["Structure", "ADA"], ["Structure", "Risk"]],
  [["Confirmation", "XRP"], ["Confirmation", "AVAX"], ["ADA", "hub"], ["Risk", "AVAX"]],
  [["XRP", "Execution"], ["AVAX", "hub"]],
  [["Execution", "AVAX"]],
];
const LINE_DURATION = 320;
const EDGES = WAVES.flatMap((wave, index) =>
  wave.map(([from, to]) => ({ from, to, delay: 280 + index * 500 }))
);
const NODE_DELAYS = { hub: 0 };
for (const { to, delay } of EDGES) {
  NODE_DELAYS[to] ??= delay + LINE_DURATION;
}

function CoinMark({ symbol }) {
  if (symbol === "BTC") return <g><circle r="9.5" fill="#f7931a"/><text y="5.2" textAnchor="middle" fontFamily="Arial,sans-serif" fontSize="15" fontWeight="700" fill="#fff" transform="rotate(12)">₿</text></g>;
  if (symbol === "ETH") return <g><path d="M0 -10.2 L-6 0 L0 3.5 L6 0 Z" fill="#7986ba"/><path d="M0 -10.2 V3.5 L6 0 Z" fill="#4d5894"/><path d="M-6 2 L0 10.5 L6 2 L0 5.4 Z" fill="#7986ba"/><path d="M0 5.4 V10.5 L6 2 Z" fill="#4d5894"/></g>;
  if (symbol === "SOL") return <g><path d="M-7 -7 H9 L5.4 -3.4 H-10.5 Z" fill="#27d9bb"/><path d="M-10  -1.8 H5.7 L9.4 1.8 H-6.3 Z" fill="#63a7e9"/><path d="M-7 3.6 H9 L5.4 7.2 H-10.5 Z" fill="#a071f5"/></g>;
  if (symbol === "XRP") return <g fill="none" stroke="#30363b" strokeWidth="2.6" strokeLinecap="round"><path d="M-9 -6 L-3 0 Q0 3 3 0 L9 -6 M-9 8 L-3 2 Q0 -1 3 2 L9 8"/></g>;
  if (symbol === "AVAX") return <g><circle r="10" fill="#e84142"/><path d="M-5.5 5 L.5 -6 L4 0 L1 5 Z M4.5 1 L7 5 H2.5 Z" fill="#fff"/></g>;
  if (symbol === "ADA") return <g fill="#3566b4">{[0,1,2,3,4,5].map(i => <g key={i} transform={`rotate(${i*60})`}><circle cy="-5" r="1.65"/><circle cy="-9" r=".95"/></g>)}<circle r="2"/></g>;
  return <g fill="#eab308"><path d="M0 -9.5 L6 -3.5 L3.6 -1.1 L0 -4.7 L-3.6 -1.1 L-6 -3.5 Z M0 9.5 L-6 3.5 L-3.6 1.1 L0 4.7 L3.6 1.1 L6 3.5 Z"/><path d="M0 -2.6 L2.6 0 L0 2.6 L-2.6 0 Z M-7.3 -2.6 L-4.7 0 L-7.3 2.6 L-9.9 0 Z M7.3 -2.6 L9.9 0 L7.3 2.6 L4.7 0 Z"/></g>;
}


export default function TradingSystemsGraphic({ className }) {
  const ref = useRef(null);
  const id = useId();
  const { w, h } = useSize(ref);
  const inView = useInView(ref);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (inView) setStarted(true);
  }, [inView]);
  const width = w || 360;
  const height = h || 190;
  const scale = Math.min(width / 360, height / 190);
  const radius = 14 * scale;
  const vertical = (y) => (.025 + .89 * y) * height;
  const coin = (x, y) => ({ x: x * width, y: vertical(y), r: radius });
  const pill = (x, y, label) => ({
    x: x * width, y: vertical(y), label,
    w: (label.length * 5.8 + 20) * scale, h: 25 * scale,
  });
  const nodes = {
    Trend: pill(.14, .12, "Trend"),
    BTC: coin(.07, .43),
    ETH: coin(.37, .27),
    BNB: coin(.54, .07),
    Levels: pill(.73, .15, "Levels"),
    hub: { x: width / 2, y: vertical(.5), r: 29 * scale },
    SOL: coin(.94, .35),
    Confirmation: pill(.84, .57, "Confirm"),
    XRP: coin(.88, .76),
    Execution: pill(.87, .945, "Execute"),
    Risk: pill(.49, .945, "Risk"),
    AVAX: coin(.63, .77),
    ADA: coin(.26, .61),
    Structure: pill(.13, .85, "Structure"),
  };

  useEffect(() => {
    const graphic = ref.current;
    const svg = graphic?.querySelector("svg");
    const card = graphic?.closest(".learn-card");
    if (!svg || !card) return;

    const media = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const points = Object.fromEntries(
      [...svg.querySelectorAll("[data-network-node]")].map((element) => {
        const { networkNode, x, y } = element.dataset;
        return [networkNode, { element, x: Number(x), y: Number(y), dx: 0, dy: 0, strength: 0 }];
      })
    );
    const wires = [...svg.querySelectorAll("[data-from]")];
    let pointer = null;
    let frame = 0;
    let previousTime = 0;

    const render = (time) => {
      frame = 0;
      const delta = previousTime ? Math.min(time - previousTime, 40) : 16;
      previousTime = time;
      const ease = 1 - Math.exp(-delta / 85);
      const matrix = svg.getScreenCTM();
      const cursor = pointer && matrix ? new DOMPoint(pointer.x, pointer.y).matrixTransform(matrix.inverse()) : null;
      let moving = false;

      for (const point of Object.values(points)) {
        const dx = cursor ? cursor.x - point.x : 0;
        const dy = cursor ? cursor.y - point.y : 0;
        const distance = Math.hypot(dx, dy);
        const near = cursor ? Math.max(0, 1 - distance / 90) : 0;
        const strength = near * near * (3 - 2 * near);
        const targetX = dx / (distance + 18) * 12 * strength;
        const targetY = dy / (distance + 18) * 12 * strength;
        point.dx += (targetX - point.dx) * ease;
        point.dy += (targetY - point.dy) * ease;
        point.strength += (strength - point.strength) * ease;
        moving ||= Math.abs(targetX - point.dx) + Math.abs(targetY - point.dy) > .015 || Math.abs(strength - point.strength) > .002;
        const zoom = 1 + point.strength * .09;
        point.element.setAttribute("transform", `translate(${point.x + point.dx} ${point.y + point.dy}) scale(${zoom})`);
        point.element.style.setProperty("--proximity", point.strength.toFixed(3));
      }

      for (const wire of wires) {
        const from = points[wire.dataset.from];
        const to = points[wire.dataset.to];
        wire.setAttribute("x1", from.x + from.dx);
        wire.setAttribute("y1", from.y + from.dy);
        wire.setAttribute("x2", to.x + to.dx);
        wire.setAttribute("y2", to.y + to.dy);
      }
      if (moving) frame = requestAnimationFrame(render);
      else previousTime = 0;
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };
    const reset = () => {
      pointer = null;
      schedule();
    };
    const move = (event) => {
      if (!media.matches || event.pointerType !== "mouse") return;
      const bounds = card.getBoundingClientRect();
      pointer = event.clientX >= bounds.left && event.clientX <= bounds.right &&
        event.clientY >= bounds.top && event.clientY <= bounds.bottom
        ? { x: event.clientX, y: event.clientY } : null;
      schedule();
    };

    // Listen to pointer movement even when the decorative SVG is not a hit target.
    window.addEventListener("pointermove", move, { passive: true, capture: true });
    window.addEventListener("blur", reset);
    window.addEventListener("scroll", reset, { passive: true });
    document.documentElement.addEventListener("pointerleave", reset);
    media.addEventListener("change", reset);
    return () => {
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("blur", reset);
      window.removeEventListener("scroll", reset);
      document.documentElement.removeEventListener("pointerleave", reset);
      media.removeEventListener("change", reset);
      cancelAnimationFrame(frame);
    };
  }, [width, height]);

  return (
    <div ref={ref} className={cx("ivx-art ivx-network", started && "is-started", className)} aria-hidden="true">
      <svg className="ivx-network__svg" viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <radialGradient id={id + "-light"}>
            <stop stopColor="#ffdcc9" stopOpacity=".52" />
            <stop offset="1" stopColor="#fff3eb" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={id + "-hub"} x2=".85" y2="1">
            <stop stopColor="#fff" />
            <stop offset="1" stopColor="#ffe6d7" />
          </linearGradient>
        </defs>
        <ellipse cx={width / 2} cy={height / 2} rx={width * 0.46} ry={height * 0.57} fill={`url(#${id}-light)`} />
        {EDGES.map(({ from, to, delay }) => (
          <line key={from + to} className="ivx-network__wire" pathLength="1" data-from={from} data-to={to}
            x1={nodes[from].x} y1={nodes[from].y} x2={nodes[to].x} y2={nodes[to].y}
            style={{ "--reveal-delay": `${delay}ms`, "--draw-duration": `${LINE_DURATION}ms` }} />
        ))}
        {Object.entries(nodes).map(([symbol, { x, y, r, label, w, h }]) => {
          return (
            <g key={symbol} data-network-node={symbol} data-x={x} data-y={y} transform={`translate(${x} ${y})`}>
              <g className="ivx-network__element" style={{ "--reveal-delay": `${NODE_DELAYS[symbol]}ms` }}>
              {label ? (
                <>
                  <rect x={-w/2} y={-h/2} width={w} height={h} rx={h/2} className="ivx-network__shell" fill="#fff" />
                  <text textAnchor="middle" dominantBaseline="central" fontSize={11 * scale} className="ivx-network__label">{label}</text>
                </>
              ) : (
                <>
                  <circle r={r} className="ivx-network__shell" fill={symbol === "hub" ? `url(#${id}-hub)` : "#fff"} />
                  {symbol === "hub" ? (
                    <image href={logo} x={-r / 2} y={-r / 2} width={r} height={r} />
                  ) : (
                    <g transform={`scale(${r / 17})`}><CoinMark symbol={symbol} /></g>
                  )}
                </>
              )}
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
