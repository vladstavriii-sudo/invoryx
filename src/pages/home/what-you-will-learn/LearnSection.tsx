import { RevealWords } from '../../../shared/RevealWords';
import { Button } from '../../../shared/ui';
import { MarketStructure, TradingSystems, RiskManagement, TradeExecution } from './graphics/index.js';
import './graphics/graphics.css';

const learnCards = [
  [<><em><RevealWords text="Market" /></em>{' '}<RevealWords text="Structure" start={1} /></>, 'Learn how price moves, forms trends, and reacts to key levels within a structured market environment.', 'Explore Market Structure', 'structure'],
  [<><RevealWords text="Trading" />{' '}<em><RevealWords text="Systems" start={1} /></em></>, 'Build repeatable trading frameworks based on logic, rules, and consistency.', null, 'framework'],
  [<><em><RevealWords text="Risk" /></em>{' '}<RevealWords text="Management" start={1} /></>, 'Learn how to control risk, manage position size, and protect capital in every trade.', null, 'risk'],
  [<><em><RevealWords text="Trade" /></em>{' '}<RevealWords text="Execution" start={1} /></>, 'Develop a disciplined execution process focused on precision, timing, and consistency.', 'See Execution Process', 'execution'],
 ] as const;

function LearnArtwork({ kind }: { kind: typeof learnCards[number][3] }) {
  const Graphic = { structure: MarketStructure, framework: TradingSystems, risk: RiskManagement, execution: TradeExecution }[kind];
  return <div className="learn-window-stage" aria-hidden="true"><Graphic /></div>;
}

export function LearnSection() {
  return (
    <section className="learn-section section-grid" id="learn">
      <div className="section-title">
        <h2><RevealWords text="What You" />{' '}<em className="heading-accent"><RevealWords text="Will Learn" start={2} /></em></h2>
        <p>Core principles and skills that form a structured, systematic approach to trading.</p>
      </div>
      <div className="learn-grid">
        {learnCards.map(([title, copy, action, kind], i) => (
          <article className={`learn-card learn-card-${i + 1}`} key={kind}>
            {(kind === 'framework' || kind === 'risk') && (
              <svg className="learn-card-outline" width="100%" height="100%" aria-hidden="true">
                <rect x=".5" y=".5" rx="29.5" />
              </svg>
            )}
            <div className="learn-card-copy"><h3>{title}</h3><p>{copy}</p>{action && <Button accent href="#program">{action}</Button>}</div>
            <LearnArtwork kind={kind} />
          </article>
        ))}
      </div>
    </section>
  );
}
