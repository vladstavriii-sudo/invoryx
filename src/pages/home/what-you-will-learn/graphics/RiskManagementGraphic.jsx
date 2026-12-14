import React, { useRef } from "react";
import { useSteps, useCountUp, fmt, cx } from "./hooks";
import { PanelHeader, Pill, IconRisk } from "./ui";

const SEGMENTS = 24;
const USED = 0.4; // % дневного риска из лимита 1.0%

// 0 idle · 1 ввод · 2 расчёт позиции · 3 дневной лимит · 4 hold · 5 fade-out
const DURATIONS = [500, 1500, 1400, 1500, 2600];

export default function RiskManagementGraphic({ className }) {
  const ref = useRef(null);
  const { step, inView } = useSteps(ref, DURATIONS);
  const on = (n) => step >= n && step < 5;

  const balance = useCountUp(on(1) ? 25000 : 0, 1000);
  const risk = useCountUp(on(1) ? 1 : 0, 1000);
  const stop = useCountUp(on(1) ? 2.4 : 0, 1000);
  const size = useCountUp(on(2) ? 10416 : 0, 1100);
  const used = useCountUp(on(3) ? USED : 0, 900);
  const lit = Math.round((used / 1) * SEGMENTS);

  return (
    <div ref={ref} className={cx("ivx-art ivx-rm", !inView && "is-paused", className)} aria-hidden="true">
      <div className="ivx-panel">
        <PanelHeader
          icon={<IconRisk />}
          title="Position sizing"
          sub="Fixed fractional · 1R = 1%"
          right={<Pill tone={on(3) ? "accent" : step >= 1 && step < 5 ? "busy" : "neutral"}>{on(3) ? "Within limit" : "Calculating"}</Pill>}
        />

        <div className="ivx-bd">
          <div className="ivx-fields">
            <Field label="Balance" value={`$${fmt(balance)}`} active={step === 1} />
            <Field label="Risk" value={`${fmt(risk, 1)}%`} active={step === 1} />
            <Field label="Stop" value={`${fmt(stop, 1)}%`} active={step === 1} />
          </div>

          <div className="ivx-rm__split">
            <div className={cx("ivx-rm__stat", on(2) && "is-on")}>
              <span>Position size</span>
              <b>
                ${fmt(size)}<small> · risk $250</small>
              </b>
            </div>
            <div className={cx("ivx-rm__stat", on(3) && "is-on")}>
              <span>Daily risk used</span>
              <b>
                {fmt(used, 1)}%<small> / 1.0%</small>
              </b>
              <div className="ivx-seg">
                {Array.from({ length: SEGMENTS }, (_, i) => (
                  <i key={i} className={i < lit ? "is-on" : ""} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, active }) {
  return (
    <div className={cx("ivx-field", active && "is-active")}>
      <span>{label}</span>
      <b>{value}</b>
    </div>
  );
}
