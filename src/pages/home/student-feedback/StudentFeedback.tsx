import { RevealWords } from '../../../shared/RevealWords';
import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { Arrow, Button } from '../../../shared/ui';
import flower from '../../../shared/assets/flower-mark.svg';

import olivia from './assets/olivia-turner.png';

import james from './assets/james-collins.png';

import daniel from './assets/daniel-moore.png';

import emma from './assets/emma-richardson.png';

import lucas from './assets/lucas-bennett.png';

import mark from './assets/mark-davidson.png';

const reviews = [
  ['Olivia Turner', olivia, 'The biggest shift for me was understanding risk properly. The program doesn’t promise shortcuts — it teaches discipline. That changed how I approach trades.', 'Part-Time Trader'],
  ['James Collins', james, 'Before joining Invoryx, I was constantly jumping between strategies. The structured approach helped me slow down and focus on process instead of outcomes. My trading became more consistent and far less emotional.', 'Private Trader'],
  ['Daniel Moore', daniel, 'I used to overcomplicate everything. The structured modules helped me simplify my decision-making. Now I follow a clear process instead of reacting emotionally to the market.', 'Retail Trader'],
  ['Emma Richardson', emma, 'The risk management section alone was worth it. It changed how I think about position sizing and capital protection. I feel more controlled and less reactive.', 'FX Trader'],
  ['Lucas Bennett', lucas, 'What stands out is the framework’s consistency. Every concept connects logically. It feels like learning a system, not random strategies.', 'Independent Trader'],
  ['Mark Davidson', mark, 'What I appreciate most is the clarity. Each module builds on the previous one. There’s no noise — just a structured framework that makes sense.', 'Independent Analyst'],
];

export function StudentFeedback() {
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const element = track.current;
    if (!element) return;

    const updateEdges = () => setEdges({
      start: element.scrollLeft <= 1,
      end: element.scrollWidth - element.clientWidth - element.scrollLeft <= 1,
    });
    const observer = new ResizeObserver(updateEdges);
    observer.observe(element);
    element.addEventListener('scroll', updateEdges, { passive: true });
    updateEdges();
    return () => {
      observer.disconnect();
      element.removeEventListener('scroll', updateEdges);
    };
  }, []);

  function move(event: MouseEvent<HTMLButtonElement>, direction: number) {
    const element = track.current;
    if (!element) return;

    const pulse = event.currentTarget.querySelector('.feedback-pulse');
    if (pulse && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      pulse.getAnimations().forEach(animation => animation.cancel());
      pulse.animate(
        [
          { boxShadow: 'inset 0 0 3px 0 #ff511a00', offset: 0 },
          { boxShadow: 'inset 0 0 15px 11px #ff511a', offset: .24 },
          { boxShadow: 'inset 0 0 11px 4px #ff511ab8', offset: .56 },
          { boxShadow: 'inset 0 0 3px 0 #ff511a00', offset: 1 },
        ],
        { duration: 620, easing: 'cubic-bezier(.25, .6, .35, 1)' },
      );
    }

    const cards = Array.from(element.querySelectorAll('.feedback-card'));
    const trackCenter = element.getBoundingClientRect().left + element.clientWidth / 2;
    const offsets = cards.map(card => {
      const { left, width } = card.getBoundingClientRect();
      return left + width / 2 - trackCenter;
    });
    const current = offsets.reduce((closest, offset, index) => (
      Math.abs(offset) < Math.abs(offsets[closest]) ? index : closest
    ), 0);
    const target = offsets[current + direction];
    if (target !== undefined) element.scrollTo({ left: element.scrollLeft + target });
  }

  return (
    <section className="feedback-section section-grid" id="student-feedback" aria-labelledby="feedback-title">
      <header className="feedback-header">
        <div className="section-title feedback-intro">
          <span className="feedback-label">Student Feedback</span>
          <h2 id="feedback-title"><RevealWords text="Structured Learning." /><br /><em className="heading-accent"><RevealWords text="Real Progress." start={2} /></em></h2>
          <p>Real feedback from traders focused on long-term consistency.</p>
        </div>
        <div className="feedback-controls">
          <button type="button" className="button button-light carousel-arrow carousel-prev" aria-label="Previous review" aria-controls="feedback-track" disabled={edges.start} onClick={event => move(event, -1)}><span className="feedback-pulse" aria-hidden="true" /><Arrow /></button>
          <button type="button" className="button button-light carousel-arrow" aria-label="Next review" aria-controls="feedback-track" disabled={edges.end} onClick={event => move(event, 1)}><span className="feedback-pulse" aria-hidden="true" /><Arrow /></button>
        </div>
      </header>
      <div className="feedback-track" id="feedback-track" ref={track} tabIndex={0} role="region" aria-label="Student reviews">
        {reviews.map(([name, avatar, copy, role]) => (
          <article className="feedback-card" key={name}>
            <h3><img className="feedback-avatar" src={avatar} alt="" width="132" height="132" /><RevealWords text={name} /></h3>
            <blockquote>“{copy}”</blockquote>
            <p className="feedback-role"><img src={flower} alt="" />{role}</p>
          </article>
        ))}
        <article className="feedback-card feedback-trust">
          <h3>
            <svg className="feedback-trust-star" viewBox="0 0 40 38" aria-hidden="true">
              <path fill="#ff511a" d="M20 0l4.7 14.5H40L27.6 23.5 32.4 38 20 29l-12.4 9 4.8-14.5L0 14.5h15.3Z" />
              <path fill="#b8320b" d="m20 29 7.6-5.5 1.1 3.4Z" />
            </svg>
            Trustpilot
          </h3>
          <p>Check out other Reviews</p>
          <Button accent href="https://www.trustpilot.com/search?query=Invoryx">See More Reviews</Button>
        </article>
      </div>
    </section>
  );
}
