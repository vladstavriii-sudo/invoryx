import { useEffect, useRef } from 'react';
import type { MouseEvent } from 'react';
import Lenis from 'lenis';
import { listenForInteractionSounds } from './shared/interactionSound';
import 'lenis/dist/lenis.css';
import { Header, Hero, BrandStrip, SoundToggle } from './pages/home/hero/Hero';
import { LearnSection } from './pages/home/what-you-will-learn/LearnSection';
import { ProgramSection } from './pages/home/program-overview/ProgramSection';
import { HowItWorks } from './pages/home/how-it-works/HowItWorks';
import { TeamPreview } from './pages/home/our-team/TeamPreview';
import { NextStep } from './pages/home/next-step/NextStep';
import { StudentFeedback } from './pages/home/student-feedback/StudentFeedback';
import { FAQ } from './pages/home/faq/FAQ';
import { Registration, RegistrationDialog } from './pages/home/registration/Registration';
import { Footer } from './pages/home/footer/Footer';

export default function App() {
  useEffect(listenForInteractionSounds, []);
  const registrationDialog = useRef<HTMLDialogElement>(null);
  const registrationAnimation = useRef<Animation | null>(null);

  function openRegistration(event: MouseEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!(event.target instanceof Element)) return;

    const trigger = event.target.closest('a[href="#registration"]');
    const dialog = registrationDialog.current;
    if (!trigger || !dialog || dialog.open || typeof dialog.showModal !== 'function') return;

    event.preventDefault();
    event.stopPropagation();
    dialog.showModal();

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    registrationAnimation.current = dialog.animate(
      [{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'scale(1)' }],
      { duration: 520, easing: 'cubic-bezier(.22, 1, .34, 1)', fill: 'both' },
    );
  }

  function closeRegistration(animated = true) {
    const dialog = registrationDialog.current;
    if (!dialog?.open || dialog.hasAttribute('data-closing')) return;

    const animation = registrationAnimation.current;
    if (!animated || !animation || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      animation?.cancel();
      registrationAnimation.current = null;
      dialog.close();
      return;
    }

    dialog.dataset.closing = 'true';
    animation.updatePlaybackRate(-1.35);
    animation.play();
    const finish = () => {
      animation.cancel();
      registrationAnimation.current = null;
      delete dialog.dataset.closing;
      dialog.close();
    };
    void animation.finished.then(finish, finish);
  }

  const topBlur = useRef<HTMLDivElement>(null);
  const bottomBlur = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let lenis: Lenis | undefined;

    function updateScrolling() {
      lenis?.destroy();
      lenis = reducedMotion.matches ? undefined : new Lenis({
        autoRaf: true,
        anchors: true,
        allowNestedScroll: true,
      });
    }

    updateScrolling();
    reducedMotion.addEventListener('change', updateScrolling);
    return () => {
      reducedMotion.removeEventListener('change', updateScrolling);
      lenis?.destroy();
    };
  }, []);

  useEffect(() => {
    const hero = document.querySelector<HTMLElement>('.hero');
    if (!hero) return;
    const updateBlur = () => {
      const { bottom: heroBottom, height: heroHeight } = hero.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, window.scrollY / (heroHeight * 0.4)));
      const easedProgress = progress * progress * (3 - 2 * progress);
      hero.style.setProperty('--hero-exit', String(easedProgress));
      hero.classList.toggle('is-exiting', progress > 0);
      topBlur.current?.classList.toggle('is-visible', heroBottom <= 0);
      const blur = bottomBlur.current;
      const distanceFromEnd = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
      blur?.classList.toggle('is-visible', window.scrollY > 0 && heroBottom < window.innerHeight && distanceFromEnd > blur.offsetHeight);
    };
    updateBlur();
    window.addEventListener('scroll', updateBlur, { passive: true });
    window.addEventListener('resize', updateBlur);
    return () => {
      window.removeEventListener('scroll', updateBlur);
      window.removeEventListener('resize', updateBlur);
    };
  }, []);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;

    const accents = document.querySelectorAll('.site-page .heading-accent');
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.remove('accent-pending');
        target.classList.add('accent-revealed');
        observer.unobserve(target);
      }
    }, { threshold: 0.4 });

    accents.forEach(accent => {
      accent.classList.add('accent-pending');
      observer.observe(accent);
    });

    return () => {
      observer.disconnect();
      accents.forEach(accent => accent.classList.remove('accent-pending', 'accent-revealed'));
    };
  }, []);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;

    const text = Array.from(document.querySelectorAll('.site-page :is(h2, h3, p, blockquote, .learn-card)'))
      .filter(element => !element.closest('.hero, .team-profile, .faq-answer, dialog'));
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.replace('text-reveal-pending', 'text-reveal-visible');
        observer.unobserve(target);
      }
    }, { rootMargin: '0px 0px -6% 0px' });

    text.forEach(element => {
      element.classList.add('text-reveal-pending');
      observer.observe(element);
    });

    return () => {
      observer.disconnect();
      text.forEach(element => element.classList.remove('text-reveal-pending', 'text-reveal-visible'));
    };
  }, []);

  useEffect(() => {
    const layout = window.matchMedia('(max-width: 800px) and (prefers-reduced-motion: no-preference)');
    const stacks = Array.from(document.querySelectorAll<HTMLElement>('.mobile-stack-track')).map(track => ({
      track,
      stage: track.firstElementChild as HTMLElement,
      cards: Array.from(track.querySelectorAll<HTMLElement>('.module-card')),
    }));

    const update = () => {
      for (const { track, stage, cards } of stacks) {
        const top = parseFloat(getComputedStyle(stage).top);
        const travel = track.offsetHeight - stage.offsetHeight;
        if (!travel || !Number.isFinite(top)) continue;
        const progress = (top - track.getBoundingClientRect().top) / travel;
        const active = Math.max(0, Math.min(cards.length - 1, Math.floor(progress * cards.length)));
        cards.forEach((card, index) => {
          const depth = String(Math.max(-1, Math.min(3, active - index)));
          if (card.dataset.stackDepth !== depth) card.dataset.stackDepth = depth;
          card.inert = index !== active;
        });
      }
    };

    const reset = () => stacks.forEach(({ cards }) => cards.forEach(card => {
      delete card.dataset.stackDepth;
      card.inert = false;
    }));

    const refresh = () => {
      stacks.forEach(({ track, stage, cards }) => {
        track.style.setProperty('--stack-card-count', String(cards.length));
        track.style.setProperty('--stack-stage-height', `${stage.offsetHeight}px`);
      });
      if (layout.matches) update();
      else reset();
    };

    const observer = new ResizeObserver(refresh);
    stacks.forEach(({ stage }) => observer.observe(stage));
    const onScroll = () => { if (layout.matches) update(); };
    refresh();
    window.addEventListener('scroll', onScroll, { passive: true });
    layout.addEventListener('change', refresh);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      layout.removeEventListener('change', refresh);
      reset();
    };
  }, []);

  return <div className="site-page" id="top" onClick={openRegistration}><div ref={topBlur} className="viewport-blur viewport-blur-top" aria-hidden="true" /><div ref={bottomBlur} className="viewport-blur viewport-blur-bottom" aria-hidden="true" /><div className="page-rails" aria-hidden="true" /><Header /><Hero /><SoundToggle /><BrandStrip /><LearnSection /><ProgramSection /><HowItWorks /><TeamPreview /><NextStep /><StudentFeedback /><FAQ /><Registration /><Footer /><RegistrationDialog dialogRef={registrationDialog} onClose={closeRegistration} /></div>;
}
