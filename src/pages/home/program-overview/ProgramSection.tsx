import { playInteractionSound } from '../../../shared/interactionSound';
import { RevealWords } from '../../../shared/RevealWords';
import { useLayoutEffect, useRef } from 'react';
import foundations from './assets/market-foundations.webp';
import risk from './assets/risk-planning.webp';
import systems from './assets/trading-systems.webp';
import execution from './assets/execution.webp';
import marker from './assets/scroll-marker.svg';
import flower from '../../../shared/assets/flower-mark.svg';

const modules = [
  {
    number: 'I',
    title: <><RevealWords text="Market" />{' '}<em><RevealWords text="Foundations" start={1} /></em></>,
    image: foundations,
    copy: 'This module focuses on understanding how markets move and form structure. You learn how price behaves, how trends develop, and why structure matters for making informed trading decisions.',
    tags: ['Market Structure', 'Price Behavior', 'Trend Dynamics'],
  },
  {
    number: 'II',
    title: <><em><RevealWords text="Risk & Trade" /></em>{' '}<RevealWords text="Planning" start={3} /></>,
    image: risk,
    copy: 'Here we focus on risk management and trade preparation. You learn how to control risk, define position size, and plan trades before entering the market.',
    tags: ['Risk Control', 'Position Sizing', 'Trade Planning'],
  },
  {
    number: 'III',
    title: <><RevealWords text="Trading" />{' '}<em><RevealWords text="Systems" start={1} /></em></>,
    image: systems,
    copy: 'This module introduces structured trading systems built on logic, rules, and repeatability. You learn how to turn analysis into frameworks that can be applied consistently across different market conditions.',
    tags: ['System Logic', 'Rule-Based Models', 'Repeatability'],
  },
  {
    number: 'IV',
    title: <em><RevealWords text="Execution & Discipline" /></em>,
    image: execution,
    copy: 'The final module focuses on execution quality and discipline. You learn how to follow your rules, manage decisions under pressure, and improve consistency through structured review.',
    tags: ['Execution Process', 'Decision Discipline', 'Consistency'],
  },
];

function ModuleCard({ module }: { module: (typeof modules)[number] }) {
  return (
    <article className="module-card">
      <div className="module-body">
        <span className="module-number"><span>{module.number}</span> Module</span>
        <h3>{module.title}</h3>
        <p>{module.copy}</p>
        <ul className="module-tags">
          {module.tags.map(tag => <li key={tag}><img src={flower} alt="" /><span>{tag}</span></li>)}
        </ul>
      </div>
      <div className="module-visual"><img src={module.image} alt="" width="960" height="960" decoding="async" /></div>
    </article>
  );
}

export function ProgramSection() {
  const gridRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const grid = gridRef.current;
    const cards = grid?.querySelectorAll('.module-card');
    const first = cards?.[0];
    const last = cards?.[cards.length - 1];
    const track = grid?.querySelector<HTMLElement>('.module-marker-track');
    const marker = track?.querySelector('.module-marker');
    if (!grid || !first || !last || !track || !marker) return;

    const desktop = window.matchMedia('(min-width: 801px) and (hover: hover) and (pointer: fine)');
    const pixelsPerTick = 26;
    let previousOffset: number | undefined;
    let travel = 0;
    let tick = 0;

    function updateMarkerSound() {
      if (!desktop.matches || !track || !marker) return;
      const bounds = marker.getBoundingClientRect();
      const offset = bounds.top - track.getBoundingClientRect().top;
      if (previousOffset !== undefined && bounds.bottom > 0 && bounds.top < window.innerHeight) {
        travel += Math.abs(offset - previousOffset);
        if (travel >= pixelsPerTick) {
          travel %= pixelsPerTick;
          playInteractionSound('clock', 2 ** (-(1 + tick % 2) / 12));
          tick += 1;
        }
      } else {
        travel = 0;
      }
      previousOffset = offset;
    }

    const updateTrack = () => {
      previousOffset = undefined;
      travel = 0;
      grid.style.setProperty('--marker-start', `${first.getBoundingClientRect().height / 2}px`);
      grid.style.setProperty('--marker-end', `${last.getBoundingClientRect().height / 2}px`);
    };

    updateTrack();
    const observer = new ResizeObserver(updateTrack);
    observer.observe(first);
    observer.observe(last);
    window.addEventListener('scroll', updateMarkerSound, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', updateMarkerSound);
    };
  }, []);

  return (
    <section className="program-section section-grid" id="program">
      <div className="mobile-stack-track">
        <div className="program-stage">
        <div className="section-title centered-title"><h2><RevealWords text="Program" />{' '}<em className="heading-accent"><RevealWords text="Overview" start={1} /></em></h2><p>A structured curriculum designed to develop systematic trading skills step by step.</p></div>
          <div className="module-grid" ref={gridRef}>
            {modules.map(module => <ModuleCard module={module} key={module.number} />)}
            <div className="module-marker-track" aria-hidden="true">
              <img className="module-marker" src={marker} alt="" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
