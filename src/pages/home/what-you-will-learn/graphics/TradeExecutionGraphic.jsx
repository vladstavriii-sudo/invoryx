import React, { useRef } from "react";
import { useSteps, useSize, smoothPath, cx } from "./hooks";
import { PanelHeader, Pill, Float, IconExecution } from "./ui";

const LEVELS = { tp: 80, en: 44, sl: 28 }; // шкала 0–100
const FIELDS = [
  ["Entry", "6,940.25"],
  ["Stop", "6,918.00"],
  ["Target", "7,002.50"],
];
// цена: [x 0..1, уровень 0..100]
const PATH_A = [[0, 64], [0.08, 68], [0.16, 59], [0.25, 63], [0.33, 54], [0.41, 51], [0.48, 44]];
const PATH_B = [[0.48, 44], [0.55, 49], [0.62, 47], [0.7, 59], [0.78, 61], [0.87, 73], [0.96, 80]];

// 0 idle · 1 тикет (draft) · 2 отправка → pending · 3 цена идёт к входу · 4 filled
// 5 сопровождение · 6 цель · 7 fade-out
const DURATIONS = [500, 1400, 900, 1800, 1300, 2000, 2800];

export default function TradeExecutionGraphic({ className }) {
  const ref = useRef(null);
  const plotRef = useRef(null);
  const { step, cycle, inView, started } = useSteps(ref, DURATIONS);
  const { w, h } = useSize(plotRef);

  const status = [
    { tone: "neutral", label: "Draft" },
    { tone: "neutral", label: "Draft" },
    { tone: "busy", label: "Pending" },
    { tone: "busy", label: "Pending" },
    { tone: "accent", label: "Filled" },
    { tone: "accent", label: "Managing" },
    { tone: "accent", label: "Closed +2.8R" },
    { tone: "accent", label: "Closed +2.8R" },
  ][step];
  const filled = step >= 4 && step < 7;
  const hit = step === 6;
  const levels = step >= 1 && step < 7;

  const AXIS = 62;
  const plotW = Math.max(0, w - AXIS);
  const X = (t) => 4 + t * (plotW - 8);
  const Y = (p) => 14 + (1 - (p - 16) / (92 - 16)) * (h - 28);
  const toPx = (pts) => pts.map(([t, p]) => [X(t), Y(p)]);
  const entryX = X(0.48);

  return (
    <div ref={ref} className={cx("ivx-art ivx-te", !inView && "is-paused", className)} aria-hidden="true">
      <div className="ivx-panel ivx-panel--fill">
        <PanelHeader
          icon={<IconExecution />}
          title="Buy limit"
          sub="ES · 15m"
          right={<Pill tone={status.tone}>{status.label}</Pill>}
        />

        <div className="ivx-te__fields">
          {FIELDS.map(([k, v], i) => (
            <div key={k}>
              <span>{k}</span>
              <b className={cx("ivx-reveal", levels && "is-on")} style={{ transitionDelay: `${i * 180}ms` }}>{v}</b>
            </div>
          ))}
        </div>
        <div className="ivx-plot" ref={plotRef}>
          {w > 0 && started && (
            <div className="ivx-plot__layer" key={cycle}>
              <svg width={w} height={h}>
                <rect x={entryX} y={Y(LEVELS.tp)} width={plotW - entryX} height={Y(LEVELS.en) - Y(LEVELS.tp)} className={cx("ivx-te__zone is-tp", filled && "is-on")} />
                <rect x={entryX} y={Y(LEVELS.en)} width={plotW - entryX} height={Y(LEVELS.sl) - Y(LEVELS.en)} className={cx("ivx-te__zone is-sl", filled && "is-on")} />
                {Object.entries(LEVELS).map(([k, p]) => (
                  <line key={k} x1="0" x2={plotW} y1={Y(p)} y2={Y(p)} className={cx("ivx-te__lvl", `is-${k}`, levels && "is-on")} />
                ))}
                {/* цена идёт с первого кадра и доходит до входа ровно к шагу 4 (filled) */}
                <path d={smoothPath(toPx(PATH_A))} pathLength="1" className="ivx-te__price ivx-te__price--intro" />
                <path d={smoothPath(toPx(PATH_B))} pathLength="1" className={cx("ivx-te__price", step >= 5 && step < 7 && "is-draw")} style={{ transitionDuration: "1.9s" }} />
                <circle cx={entryX} cy={Y(LEVELS.en)} r="10" className={cx("ivx-te__pulse", filled && "is-on")} />
                <circle cx={entryX} cy={Y(LEVELS.en)} r="4" className={cx("ivx-te__dot", filled && "is-on")} />
                <circle cx={X(0.96)} cy={Y(LEVELS.tp)} r="4" className={cx("ivx-te__dot is-tp", hit && "is-on")} />
              </svg>

              <span className={cx("ivx-axis is-tp", levels && "is-on")} style={{ top: Y(LEVELS.tp) }}>7,002.50</span>
              <span className={cx("ivx-axis is-accent", levels && "is-on")} style={{ top: Y(LEVELS.en) }}>6,940.25</span>
              <span className={cx("ivx-axis is-sl", levels && "is-on")} style={{ top: Y(LEVELS.sl) }}>6,918.00</span>
            </div>
          )}
        </div>

      </div>

      <Float
        on={filled}
        icon={hit ? "up" : "check"}
        title={hit ? "Target reached · +2.8R" : "Order filled"}
        sub={hit ? "Exit executed by plan" : "2 contracts at 6,940.25"}
      />
    </div>
  );
}
