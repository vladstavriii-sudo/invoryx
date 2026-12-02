import { RevealWords } from '../../../shared/RevealWords';
import { useEffect, useRef } from 'react';
import { Button } from '../../../shared/ui';
import tree from './assets/tree-structure.svg';
import network from './assets/share-network.svg';
import lock from './assets/lock.svg';
import check from './assets/check-circle.svg';
import marketStructure from './assets/market-structure.png';
import tradingSystems from './assets/trading-systems.png';
import riskManagement from './assets/risk-management.png';
import executionProcess from './assets/trade-execution.png';

const learnCards = [
  ['Core Concept', <><em><RevealWords text="Market" /></em>{' '}<RevealWords text="Structure" start={1} /></>, 'Learn how price moves, forms trends, and reacts to key levels within a structured market environment.', 'Explore Market Structure', 'structure'],
  ['Frameworks', <><RevealWords text="Trading" />{' '}<em><RevealWords text="Systems" start={1} /></em></>, 'Build repeatable trading frameworks based on logic, rules, and consistency.', null, 'framework'],
  ['Risk Control', <><em><RevealWords text="Risk" /></em>{' '}<RevealWords text="Management" start={1} /></>, 'Learn how to control risk, manage position size, and protect capital in every trade.', null, 'risk'],
  ['Execution Process', <><em><RevealWords text="Trade" /></em>{' '}<RevealWords text="Execution" start={1} /></>, 'Develop a disciplined execution process focused on precision, timing, and consistency.', 'See Execution Process', 'execution'],
 ] as const;

const artwork = { structure: marketStructure, framework: tradingSystems, risk: riskManagement, execution: executionProcess };
const icons = { structure: tree, framework: network, risk: lock, execution: check };

const artworkMotion = {
  structure: {
    viewBox: '0 0 2043 777',
    paths: ['M 431 581 C 548 582 561 463 644 453 S 773 530 908 539', 'M 429 587 C 655 609 727 621 841 451 C 881 390 902 305 949 312 C 1069 309 1101 103 1172 103 C 1258 108 1280 224 1357 267 C 1491 289 1460 430 1599 446 C 1711 447 1722 541 1835 551'],
  },
  framework: {
    viewBox: '0 0 1098 627',
    paths: ['M 512 380 C 433 402 467 459 542 472', 'M 596 380 C 676 408 637 452 567 472', 'M 478 303 C 347 271 333 250 391 230', 'M 677 395 C 776 368 853 342 785 320', 'M 443 403 L 359 432', 'M 644 405 L 736 432'],
  },
  risk: {
    viewBox: '0 0 1269 801',
    paths: ['M 223 622 C 258 424 464 175 688 179 C 922 173 1121 397 1161 618'],
  },
  execution: {
    viewBox: '0 0 1836 1059',
    paths: ['M 422 898 L 588 844', 'M 747 780 L 918 722', 'M 1070 657 L 1245 597', 'M 1394 538 L 1544 491'],
  },
};

export function LearnSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        entry.target.classList.toggle('learn-card-in-view', entry.isIntersecting);
      }
    }, { threshold: 0.2 });

    section.querySelectorAll('.learn-card').forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, []);

  return (
    <section className="learn-section section-grid" id="learn" ref={sectionRef}>
      <div className="section-title">
        <h2><RevealWords text="What You" />{' '}<em className="heading-accent"><RevealWords text="Will Learn" start={2} /></em></h2>
        <p>Core principles and skills that form a structured, systematic approach to trading.</p>
      </div>
      <div className="learn-grid">
        {learnCards.map(([label, title, copy, action, kind], i) => (
          <article className={`learn-card learn-card-${i + 1}`} key={kind}>
            {(kind === 'framework' || kind === 'risk') && (
              <svg className="learn-card-outline" width="100%" height="100%" aria-hidden="true">
                <rect x=".5" y=".5" rx="29.5" />
              </svg>
            )}
            <span className="card-label"><img src={icons[kind]} alt="" />{label}</span>
            <div className="learn-card-copy"><h3>{title}</h3><p>{copy}</p>{action && <Button accent href="#program">{action}</Button>}</div>
            <img className="learn-artwork" src={artwork[kind]} alt="" loading="lazy" />
            <svg
              className={`learn-artwork learn-artwork-motion learn-artwork-motion-${kind}`}
              viewBox={artworkMotion[kind].viewBox}
              preserveAspectRatio="xMaxYMax meet"
              aria-hidden="true"
            >
              {artworkMotion[kind].paths.map((path) => (
                <path key={path} d={path} pathLength={100} />
              ))}
            </svg>
          </article>
        ))}
      </div>
    </section>
  );
}
