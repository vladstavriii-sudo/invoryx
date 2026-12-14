import React from "react";
import { cx } from "./hooks";

/* Общие элементы — одна система для всех четырёх иллюстраций */

export function PanelHeader({ icon, title, sub, right }) {
  return (
    <div className="ivx-hd">
      <span className="ivx-hd__icon">{icon}</span>
      <div className="ivx-hd__text">
        <b>{title}</b>
        <span>{sub}</span>
      </div>
      <div className="ivx-hd__right">{right}</div>
    </div>
  );
}

/** tone: "neutral" | "busy" | "accent" */
export function Pill({ tone = "neutral", children }) {
  return (
    <span className={cx("ivx-pill", `is-${tone}`)}>
      {tone === "busy" ? <Spinner /> : <i className="ivx-pill__dot" />}
      <span key={String(children)} className="ivx-pill__label">{children}</span>
    </span>
  );
}

/** Плавающая карточка-результат (одна на иллюстрацию) */
export function Float({ on, icon = "check", title, sub, className }) {
  return (
    <div className={cx("ivx-float", on && "is-on", className)}>
      <span className="ivx-float__icon">{icon === "up" ? <IconUp /> : <IconCheck />}</span>
      <div>
        <b key={title}>{title}</b>
        <span>{sub}</span>
      </div>
    </div>
  );
}

export function Check() {
  return (
    <svg viewBox="0 0 16 16" className="ivx-check" aria-hidden="true">
      <circle cx="8" cy="8" r="8" />
      <path d="M4.8 8.2l2.1 2.1 4.3-4.5" />
    </svg>
  );
}

export function Spinner() {
  return (
    <svg viewBox="0 0 16 16" className="ivx-spinner" aria-hidden="true">
      <circle cx="8" cy="8" r="6" />
      <path d="M8 2a6 6 0 0 1 6 6" />
    </svg>
  );
}

const S = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" };

export const IconStructure = () => (
  <svg viewBox="0 0 16 16"><path {...S} d="M2 12l3.5-4 3 2L14 4" /><path {...S} d="M10.5 4H14v3.5" /></svg>
);
export const IconSystem = () => (
  <svg viewBox="0 0 16 16"><rect {...S} x="2" y="2" width="5" height="5" rx="1.2" /><rect {...S} x="9" y="9" width="5" height="5" rx="1.2" /><path {...S} d="M4.5 7v2.5a2 2 0 0 0 2 2H9" /></svg>
);
export const IconRisk = () => (
  <svg viewBox="0 0 16 16"><path {...S} d="M8 1.8l5 2v4c0 3.1-2.1 5.4-5 6.4-2.9-1-5-3.3-5-6.4v-4z" /><path {...S} d="M5.8 8l1.6 1.6L10.4 6.6" /></svg>
);
export const IconExecution = () => (
  <svg viewBox="0 0 16 16"><circle {...S} cx="8" cy="8" r="5.8" /><circle {...S} cx="8" cy="8" r="2.2" /><path {...S} d="M8 0.8v2.4M8 12.8v2.4M0.8 8h2.4M12.8 8h2.4" /></svg>
);
const IconUp = () => (
  <svg viewBox="0 0 16 16"><path {...S} d="M4 11.5L11.5 4M6 4h5.5v5.5" /></svg>
);
const IconCheck = () => (
  <svg viewBox="0 0 16 16"><path {...S} d="M3.5 8.3l3 3 6-6.3" /></svg>
);
