import React, { useEffect, useRef, useState } from "react";
import { cx, useInView } from "./hooks";

const TRANSACTIONS = [
  ["Dec 12", "BTC/USD", "+$250.00", "Spot"],
  ["Dec 11", "ETH/USD", "−$85.00", "Spot"],
  ["Dec 10", "SOL/USD", "+$120.00", "Margin"],
  ["Dec 09", "BTC/USD", "−$60.00", "Margin"],
  ["Dec 08", "ETH/USD", "+$175.00", "Spot"],
  ["Dec 07", "USDC/USD", "+$500.00", "Cash"],
];

export default function RiskManagementGraphic({ className }) {
  const ref = useRef(null);
  const inView = useInView(ref);
  const [started, setStarted] = useState(false);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (inView) setStarted(true);
  }, [inView]);

  return (
    <div ref={ref} className={cx("ivx-art ivx-risk-upload", started && "is-started", !inView && "is-paused", cycle > 0 && "is-repeating", className)} aria-hidden="true">
      <div
        key={cycle}
        className="ivx-risk-upload__surface ivx-panel"
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget && event.animationName === "ivx-import-surface") {
            setCycle((previous) => previous + 1);
          }
        }}
      >
        <div className="ivx-risk-upload__upload">
          <div className="ivx-risk-upload__message">
            <svg className="ivx-risk-upload__loader" viewBox="0 0 24 24" fill="none">
              <circle className="ivx-risk-upload__track" cx="12" cy="12" r="8.5" />
              <circle className="ivx-risk-upload__progress" cx="12" cy="12" r="8.5" pathLength="100" />
              <path className="ivx-risk-upload__check" d="m6 12 4 4 8-8" pathLength="1" />
            </svg>
            <span className="ivx-risk-upload__status"><span>Uploading</span><span>Uploaded</span></span>
            <span className="ivx-risk-upload__count">
              {[1, 2, 3].map((number) => <span key={number}>{number}/3</span>)}
            </span>
          </div>
        </div>
        <div className="ivx-risk-upload__table">
          <div className="ivx-risk-upload__row ivx-risk-upload__head">
            <span>Date</span><span>To/From</span><span>Amount</span><span>Account</span>
          </div>
          {TRANSACTIONS.map((transaction, i) => (
            <div className="ivx-risk-upload__row" key={i} style={{ "--row": i }}>
              {transaction.map((field, index) => <span key={index}>{field}</span>)}
            </div>
          ))}
          <div className="ivx-risk-upload__fade" />
        </div>
      </div>
    </div>
  );
}
