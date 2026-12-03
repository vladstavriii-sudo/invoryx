import { RevealWords } from '../../../shared/RevealWords';
import { useLayoutEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { Button } from '../../../shared/ui';

const steps = [
  {
    title: <><RevealWords text="Learn The" />{' '}<em><RevealWords text="Fundamentals" start={2} /></em></>,
    copy: 'We start with the foundations of trading: market structure, price behavior, and core risk principles.',
  },
  {
    title: <><RevealWords text="Apply Structured" />{' '}<em><RevealWords text="Frameworks" start={2} /></em></>,
    copy: 'You then work with structured trading frameworks and real market examples.',
  },
  {
    title: <><RevealWords text="Refine" />{' '}<em><RevealWords text="Execution & Discipline" start={1} /></em></>,
    copy: 'Improve execution, decision-making, and consistency through structured review.',
  },
];

function ProcessChart() {
  const curve = 'M32 492 C58 548 93 566 126 565 C257 572 368 351 491 362 C530 364 544 387 589 394 C723 428 845 245 965 155 C1023 111 1080 89 1140 111 C1176 122 1212 120 1238 108';

  return (
    <div className="process-artwork" aria-hidden="true">
      <svg className="process-chart" viewBox="0 0 1270 824" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="process-trend-fade">
            <stop stopColor="#ff511a" stopOpacity="0" />
            <stop offset=".08" stopColor="#ff511a" stopOpacity=".52" />
            <stop offset=".91" stopColor="#ff511a" stopOpacity=".52" />
            <stop offset="1" stopColor="#ff511a" stopOpacity="0" />
          </linearGradient>
          <filter id="process-curve-glow" x="-.1" y="-.2" width="1.2" height="1.4">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>
        <polyline
          className="process-trend" vectorEffect="non-scaling-stroke" pathLength="1"
          points="30,411 45,445 49,435 54,451 57,440 67,529 87,463 109,548 132,485 156,548 168,488 182,500 187,475 208,536 219,447 247,507 259,480 265,495 284,437 297,464 318,366 344,421 363,327 374,356 381,334 398,379 411,322 434,362 448,338 458,356 477,277 499,353 522,329 542,363 555,337 562,346 579,301 589,328 597,305 623,383 632,337 643,349 666,296 674,315 687,280 714,351 733,274 745,300 751,288 764,314 795,207 808,243 822,180 847,245 857,234 859,217 867,225 876,136 887,159 896,117 919,177 942,79 956,126 966,111 978,53 985,72 992,58 997,73 1008,37 1025,112 1034,76 1041,95 1048,83 1056,102 1078,51 1093,93 1111,73 1118,82 1144,21 1160,93 1169,85 1175,96 1190,74 1200,95 1215,64 1223,84 1233,69 1242,79"
        />
        <path className="process-curve-glow" vectorEffect="non-scaling-stroke" pathLength="1" d={curve} transform="translate(0 26)" />
        <path className="process-curve" vectorEffect="non-scaling-stroke" pathLength="1" d={curve} />
      </svg>
      {[[126, 565, 0.184], [589, 394, 0.478], [965, 155, 0.71]].map(([x, y, arrival], index) => (
        <svg
          key={x}
          className="process-marker"
          style={{ left: `${x / 1270 * 100}%`, top: `${y / 824 * 100}%`, '--process-marker-arrival': arrival } as CSSProperties}
          viewBox="0 0 58 58"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`process-marker-fill-${index}`} x2="0" y2="1">
              <stop stopColor="#fff" stopOpacity=".9" />
              <stop offset=".35" stopColor="#fff8f4" stopOpacity=".48" />
              <stop offset=".7" stopColor="#ffa181" stopOpacity=".28" />
              <stop offset="1" stopColor="#fff" stopOpacity=".7" />
            </linearGradient>
          </defs>
          <circle cx="29" cy="29" r="28" fill={`url(#process-marker-fill-${index})`} stroke="#fff" strokeOpacity=".78" />
          <path d="M10 19a21 21 0 0 1 28-10" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="29" cy="29" r="9" fill="#fffdfb" />
        </svg>
      ))}
    </div>
  );
}

export function HowItWorks() {
  const section = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const element = section.current;
    if (!element || !('IntersectionObserver' in window)) return;

    const revealThreshold = .22;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < revealThreshold) return;
      element.dataset.chartReveal = 'playing';
      observer.disconnect();
    }, { threshold: revealThreshold });

    element.dataset.chartReveal = 'waiting';
    observer.observe(element);
    return () => {
      observer.disconnect();
      delete element.dataset.chartReveal;
    };
  }, []);

  return (
    <section ref={section} className="how-section section-grid" id="how-it-works" aria-labelledby="process-title">
      <ProcessChart />
      <div className="section-title process-intro">
        <h2 id="process-title"><RevealWords text="How It" />{' '}<em className="heading-accent"><RevealWords text="Works" start={2} /></em></h2>
        <p>A clear and structured learning process designed to build consistent trading skills.</p>
        <Button secondary href="#program">View Program</Button>
      </div>
      <ol className="process-steps">
        {steps.map(({ title, copy }, index) => (
          <li className={`process-step process-step-${index + 1}`} key={index}>
            <span className="process-number" aria-hidden="true">{index + 1}</span>
            <div className="process-step-copy">
              <h3>{title}</h3>
              <p>{copy}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
