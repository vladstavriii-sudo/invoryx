import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Button } from '../../../shared/ui';
import founderPortrait from './assets/daniel-hartman.jpg';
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

export function TeamPreview() {
  const section = useRef<HTMLElement>(null);
  const overview = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [stacked, setStacked] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 801px) and (min-height: 480px)');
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

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let settleTimer = 0;
    let lastFrameTime = 0;
    let displayed = 0;
    let target = 0;

    function paint(progress: number) {
      stage?.style.setProperty('--team-card-progress', String(progress));
      setActive(Math.round(progress));
    }

    function animate(now: number) {
      const elapsed = now - lastFrameTime;
      lastFrameTime = now;
      displayed += (target - displayed) * (1 - Math.exp(-elapsed / 48));
      if (Math.abs(target - displayed) < .003) {
        frame = 0;
        displayed = target;
        paint(displayed);
        return;
      }

      paint(displayed);
      frame = requestAnimationFrame(animate);
    }

    function moveTo(progress: number) {
      target = progress;
      if (motion.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        displayed = target;
        paint(displayed);
      } else if (!frame && displayed !== target) {
        lastFrameTime = performance.now();
        frame = requestAnimationFrame(animate);
      }
    }

    const readProgress = () => {
      const travel = track.offsetHeight - stage.offsetHeight;
      const progress = Math.max(0, -track.getBoundingClientRect().top / Math.max(1, travel));
      const step = Math.min(team.length - 1, progress * (team.length - 1 + finalCardHold));
      const index = Math.floor(step);
      const transition = Math.max(0, (step - index - 0.42) / 0.58);
      return index + transition;
    };

    let lastProgress = readProgress();
    displayed = target = Math.round(lastProgress);
    paint(displayed);

    const update = () => {
      const progress = readProgress();
      if (progress === lastProgress) return;
      lastProgress = progress;
      window.clearTimeout(settleTimer);
      moveTo(progress);
      if (!Number.isInteger(progress)) {
        settleTimer = window.setTimeout(() => moveTo(Math.round(progress)), 140);
      }
    };

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.clearTimeout(settleTimer);
      cancelAnimationFrame(frame);
    };
  }, [stacked]);

  return (
    <section ref={section} className={`team-section section-grid${stacked ? ' team-section-stacked' : ''}`} id="team" aria-labelledby="team-title" style={{ '--team-track-steps': team.length - 1 + finalCardHold } as CSSProperties}>
      {stacked && <div className="team-member-anchor" id="team-members" />}
      <div className="team-overview" ref={overview}>
        <header className="team-heading">
          <div>
            <span className="team-label">Our Team</span>
            <h2 id="team-title">Driven By <em className="heading-accent">Structure.</em></h2>
          </div>
          <p>We build trading education around discipline, logic, and structured decision-making.</p>
        </header>

        <div className="team-cards">
          {team.map((member, index) => (
            <article
              className="team-founder team-profile"
              style={{ '--team-card-index': index } as CSSProperties}
              aria-hidden={stacked && index !== active ? true : undefined}
              id={!stacked && index === 1 ? 'team-members' : undefined}
              key={member.name}
            >
              <img className="team-founder-photo" src={member.image} alt="" loading="lazy" />
              <div className="team-founder-copy">
                <span>{member.role}</span>
                <h3>{member.name}</h3>
                <p>{member.bio}</p>
                <p>{member.detail}</p>
              </div>
              <div className="team-experience">
                <div className="team-experience-dial" aria-hidden="true" />
                <strong className="team-serif-metric">{member.metric}<span data-suffix={member.suffix}>{member.suffix}</span></strong>
                <p>{member.caption}</p>
              </div>
            </article>
          ))}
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
