import React, { useRef } from "react";
import { useSteps, useCountUp, cx } from "./hooks";
import { PanelHeader, Pill, Check, Spinner, IconSystem } from "./ui";

const RULES = [
  { name: "Higher-timeframe trend", meta: "Bullish" },
  { name: "Pullback to key level", meta: "68,420" },
  { name: "Confirmation candle", meta: "Engulfing" },
  { name: "Risk to reward", meta: "1 : 2.8" },
];

// 0 idle · 1–4 проверка правила · 5 результат · 6 fade-out
const DURATIONS = [600, 1000, 1000, 1000, 1000, 3000];

export default function TradingSystemsGraphic({ className }) {
  const ref = useRef(null);
  const { step, inView } = useSteps(ref, DURATIONS);
  const done = Math.max(0, Math.min(RULES.length, step - 1));
  const checking = step >= 1 && step <= 4 ? step - 1 : -1;
  const valid = step === 5;
  const pct = useCountUp(step === 0 || step === 6 ? 0 : valid ? 100 : done * 25 + 10, 650);

  return (
    <div ref={ref} className={cx("ivx-art ivx-ts", !inView && "is-paused", className)} aria-hidden="true">
      <div className="ivx-panel">
        <PanelHeader
          icon={<IconSystem />}
          title="System A"
          sub="Trend pullback"
          right={<Pill tone={valid ? "accent" : step === 0 ? "neutral" : "busy"}>{valid ? "Valid" : `${done} of 4`}</Pill>}
        />

        <div className="ivx-bd">
          <div className="ivx-progress">
            <div className="ivx-progress__row">
              <span>{valid ? "All rules passed" : checking >= 0 ? RULES[checking].name : "Loading rules"}</span>
              <b>{Math.round(pct)}%</b>
            </div>
            <div className="ivx-progress__track">
              <i style={{ transform: `scaleX(${pct / 100})` }} />
            </div>
          </div>

          <ul className="ivx-list">
            {RULES.map((r, i) => {
              const st = i < done ? "done" : i === checking ? "busy" : "idle";
              return (
                <li key={r.name} className={cx("ivx-list__row", `is-${st}`)}>
                  <span className="ivx-list__state">{st === "done" ? <Check /> : st === "busy" ? <Spinner /> : <i />}</span>
                  <span className="ivx-list__name">{r.name}</span>
                  <span className="ivx-list__meta">{st === "done" ? r.meta : st === "busy" ? <em className="ivx-skel" /> : null}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
