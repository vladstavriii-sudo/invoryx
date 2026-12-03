import { RevealWords } from '../../../shared/RevealWords';
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { playInteractionSound } from '../../../shared/interactionSound';
import { Arrow, Button } from '../../../shared/ui';
import founderPortrait from './assets/daniel-hartman.jpg';
import founderMobilePortrait from './assets/daniel-hartman-mobile.jpg';
import sophiaPortrait from './assets/sophia-bennett.jpg';
import ethanPortrait from './assets/ethan-brooks.jpg';
import michaelPortrait from './assets/michael-rivera.jpg';

const finalCardHold = 0.65;

const team = [
  {
    name: 'Daniel Hartman',
    role: 'Founder & CEO',
    image: founderPortrait,
    bio: 'Daniel founded Invoryx with the idea that trading education should be built on structure, not speculation.',
    detail: 'With a background in systematic market analysis and strategic planning, he focuses on building clear frameworks.',
    caption: 'Years in market analysis and trading strategy.',
    metric: '10',
    suffix: '+',
  },
  {
    name: 'Sophia Bennett',
    role: 'Education & Research Director',
    image: sophiaPortrait,
    bio: 'Sophia leads curriculum development and turns trading research into lessons that are practical and easy to apply.',
    detail: 'She structures each module to build on the last and help learners make disciplined trading decisions.',
    metric: '500',
    suffix: '+',
    caption: 'Learners completed her trading curriculum.',
  },
  {
    name: 'Ethan Brooks',
    role: 'Risk & Strategy Analyst',
    image: ethanPortrait,
    bio: 'Ethan builds risk management frameworks that help traders protect capital and make consistent decisions under uncertainty.',
    detail: 'He develops position sizing and trade planning rules that learners can measure and apply across trades.',
    metric: '30',
    suffix: '%',
    caption: 'Lower drawdown in backtested strategies.',
  },
  {
    name: 'Michael Rivera',
    role: 'Lead Trader',
    image: michaelPortrait,
    bio: 'Michael studies market structure and turns repeatable price patterns into trading models grounded in real market behavior.',
    detail: 'He helps learners apply those models in practice and review their decisions to improve execution over time.',
    metric: '250',
    suffix: 'k',
    caption: 'US dollars in net profit from simulated trades.',
  },
];

function TeamMetric({ metric, suffix }: { metric: string; suffix: string }) {
  return (
    <strong className="team-serif-metric">
      <span className="team-metric-label">{metric}{suffix}</span>
      <span className="team-metric-reels" aria-hidden="true">
        {Array.from(metric, (digit, index) => (
          <span className="team-metric-window" key={index}>
            <span className="team-metric-reel" style={{ '--digit-delay': `${index * 55}ms` } as CSSProperties}>
              {[4, 3, 2, 1, 0].map(offset => <span key={offset}>{(Number(digit) + 10 - offset) % 10}</span>)}
            </span>
          </span>
        ))}
      </span>
      <span data-suffix={suffix} aria-hidden="true">{suffix}</span>
    </strong>
  );
}

function scrollGeometry(section: HTMLElement, overview: HTMLElement) {
  const panel = section.querySelector<HTMLElement>('.team-sticky-panel');
  const spacer = section.querySelector<HTMLElement>('.team-scroll-spacer');
  if (panel && spacer && getComputedStyle(panel).position === 'sticky') {
    const top = parseFloat(getComputedStyle(panel).top);
    const start = spacer.getBoundingClientRect().top - panel.offsetHeight;
    return { distance: top - start, travel: Math.max(1, spacer.offsetHeight) };
  }

  return { distance: -section.getBoundingClientRect().top, travel: Math.max(1, section.offsetHeight - overview.offsetHeight) };
}

export function TeamPreview() {
  const section = useRef<HTMLElement>(null);
  const overview = useRef<HTMLDivElement>(null);
  const cards = useRef<HTMLDivElement>(null);
  const [mobileActive, setMobileActive] = useState(0);
  const [active, setActive] = useState(0);
  const [stacked, setStacked] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 801px) and (min-height: 480px), (max-width: 800px) and (prefers-reduced-motion: no-preference)');
    const updateMode = () => setStacked(media.matches);
    updateMode();
    media.addEventListener('change', updateMode);
    return () => media.removeEventListener('change', updateMode);
  }, []);

  useEffect(() => {
    const stage = overview.current;
    if (!stage || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.intersectionRatio < .35) continue;
        (entry.target as HTMLElement).dataset.dialVisible = 'true';
        observer.unobserve(entry.target);
      }
    }, { threshold: .35 });

    const profiles = stage.querySelectorAll<HTMLElement>('.team-profile');
    profiles.forEach(profile => observer.observe(profile));
    return () => {
      observer.disconnect();
      profiles.forEach(profile => delete profile.dataset.dialVisible);
    };
  }, []);

  useEffect(() => {
    const track = section.current;
    const stage = overview.current;
    if (!stacked || !track || !stage) return;

    const readStep = () => {
      const { distance, travel } = scrollGeometry(track, stage);
      return Math.max(0, Math.min(team.length - 1, distance / travel * (team.length - 1 + finalCardHold)));
    };

    const animatedDesktop = window.matchMedia(
      '(min-width: 801px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    );
    let lastIndex = Math.round(readStep());
    setActive(lastIndex);

    const update = (event?: Event) => {
      const panel = stage.querySelector<HTMLElement>('.team-sticky-panel');
      const heading = stage.querySelector<HTMLElement>('.team-heading');
      if (panel && heading && getComputedStyle(panel).position === 'sticky') {
        const headerBottom = parseFloat(getComputedStyle(panel).top) - 32;
        const remaining = heading.getBoundingClientRect().bottom - headerBottom;
        heading.style.setProperty('--team-heading-opacity', String(Math.max(0, Math.min(1, remaining / 80))));
      } else {
        heading?.style.removeProperty('--team-heading-opacity');
      }
      const step = readStep();
      if (Math.abs(step - lastIndex) < .54) return;
      const index = Math.round(step);
      setActive(index);
      lastIndex = index;
      if (event?.type === 'scroll' && animatedDesktop.matches) playInteractionSound('team-turn');
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [stacked]);

  function moveProfile(index: number) {
    const track = cards.current;
    const stage = overview.current;
    const container = section.current;
    if (stacked && stage && container) {
      const { distance, travel } = scrollGeometry(container, stage);
      window.scrollTo({ top: window.scrollY - distance
        + index * travel / (team.length - 1 + finalCardHold), behavior: 'instant' });
    } else if (track) {
      track.scrollTo({ left: index * track.clientWidth, behavior: 'instant' });
    }
  }

  const visibleIndex = stacked ? active : mobileActive;

  return (
    <section ref={section} className={`team-section section-grid${stacked ? ' team-section-stacked' : ''}`} id="team" aria-labelledby="team-title" style={{ '--team-track-steps': team.length - 1 + finalCardHold } as CSSProperties}>
      {stacked && <div className="team-member-anchor" id="team-members" />}
      <div className="team-overview" ref={overview}>
        <header className="team-heading">
          <div>
            <span className="team-label">Our Team</span>
            <h2 id="team-title"><RevealWords text="Driven By" />{' '}<em className="heading-accent"><RevealWords text="Structure." start={2} /></em></h2>
          </div>
          <p>We build trading education around discipline, logic, and structured decision-making.</p>
        </header>

        <div className="team-sticky-panel">
          <div className="team-cards" id="team-profiles" ref={cards} onScroll={event => {
            const track = event.currentTarget;
            if (!stacked && track.clientWidth) setMobileActive(Math.round(track.scrollLeft / track.clientWidth));
          }}>
            {team.map((member, index) => (
              <article
                className="team-founder team-profile"
                data-stack-depth={stacked ? Math.max(-1, Math.min(3, active - index)) : undefined}
                aria-hidden={stacked && index !== active ? true : undefined}
                id={!stacked && index === 1 ? 'team-members' : undefined}
                key={member.name}
              >
                <img className="team-founder-photo team-photo-desktop" src={member.image} alt="" loading="lazy" />
                <img className="team-founder-photo team-photo-mobile" src={index === 0 ? founderMobilePortrait : member.image} alt="" loading="lazy" />
                <div className="team-founder-copy">
                  <span>{member.role}</span>
                  <h3><RevealWords text={member.name} /></h3>
                  <p>{member.bio}</p>
                  <p>{member.detail}</p>
                </div>
                <div className="team-experience">
                  <div className="team-experience-dial" aria-hidden="true" />
                  <TeamMetric metric={member.metric} suffix={member.suffix} />
                  <p>{member.caption}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="team-mobile-controls">
            <div className="team-actions">
              <button type="button" className="button button-light carousel-arrow carousel-prev" aria-label="Previous team member" aria-controls="team-profiles" disabled={visibleIndex === 0} onClick={() => moveProfile(visibleIndex - 1)}><Arrow /></button>
              <button type="button" className="button button-light carousel-arrow" aria-label="Next team member" aria-controls="team-profiles" disabled={visibleIndex === team.length - 1} onClick={() => moveProfile(visibleIndex + 1)}><Arrow /></button>
            </div>
            <span className="team-pagination" aria-live="polite">
              <strong>{visibleIndex + 1}</strong><span>/{team.length}</span>
            </span>
          </div>
        </div>

        <div className="team-overview-footer">
          <p>Built on structure, not speculation.</p>
          <div className="team-actions">
            <Button secondary href="#how-it-works">Explore Our Approach</Button>
            <Button accent arrow href="#team-members">Meet The Team</Button>
          </div>
        </div>
      </div>
      {stacked && <div className="team-scroll-spacer" aria-hidden="true" />}
    </section>
  );
}
