import { useEffect, useRef, useState } from 'react';
import type { FocusEvent, PointerEvent } from 'react';
import { Logo, Button } from '../../../shared/ui';
import { playInteractionSound, setInteractionSoundEnabled } from '../../../shared/interactionSound';
import { HeroStrings } from './HeroStrings';
import marketSummaryPhone from './assets/market-summary-phone.png';
import btcChartPhone from './assets/btc-chart-phone.png';

const headerLinks = [
  ['Home', '#top'],
  ['About Us', '#about'],
  ['How It Works', '#how-it-works'],
  ['FAQ', '#faq'],
];

function HeaderLinks({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Main navigation" onClick={onNavigate}>
      {headerLinks.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
    </nav>
  );
}

export function Header() {
  const [compact, setCompact] = useState(false);
  const [scrollingDown, setScrollingDown] = useState(false);
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 800px)').matches);
  const [menuOpen, setMenuOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const mobileLayout = window.matchMedia('(max-width: 800px)');
    let previousY = Math.max(0, window.scrollY);

    function updateHeader() {
      const currentY = Math.max(0, window.scrollY);
      setCompact(currentY > 40);
      setMobile(mobileLayout.matches);
      if (mobileLayout.matches || currentY <= 40) {
        setScrollingDown(false);
        previousY = currentY;
      } else if (Math.abs(currentY - previousY) >= 4) {
        setScrollingDown(currentY > previousY);
        previousY = currentY;
      }
    }

    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
    window.addEventListener('resize', updateHeader);
    return () => {
      window.removeEventListener('scroll', updateHeader);
      window.removeEventListener('resize', updateHeader);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    function dismissOutside(event: globalThis.PointerEvent) {
      if (document.querySelector('.registration-modal[open]')) return;
      if (!header.current?.contains(event.target as Node)) setMenuOpen(false);
    }

    function dismissWithEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented || document.querySelector('.registration-modal[open]')) return;
      setMenuOpen(false);
      menuToggle.current?.focus();
    }

    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('keydown', dismissWithEscape);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('keydown', dismissWithEscape);
    };
  }, [menuOpen]);

  const showMenuToggle = mobile || compact || menuOpen;

  return (
    <>
      <div className={menuOpen ? "header-backdrop is-visible" : "header-backdrop"} aria-hidden="true" />
      <header ref={header} className={`site-header${showMenuToggle ? ' is-compact' : ''}${menuOpen ? ' is-menu-open' : ''}${scrollingDown && !menuOpen ? ' is-scrolling-down' : ''}`}>
        <Logo />
        <button
          className="header-menu-toggle"
          type="button"
          ref={menuToggle}
          inert={!showMenuToggle}
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
          aria-controls="header-navigation"
          onClick={() => setMenuOpen(open => !open)}
        >
          <span className="header-menu-text" aria-hidden="true">{menuOpen ? 'Close' : 'Menu'}</span>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <path className="header-menu-line header-menu-line-top" d="M3 10h14" />
              <path className="header-menu-line header-menu-line-middle" d="M3 10h14" />
              <path className="header-menu-line header-menu-line-bottom" d="M3 10h14" />
            </g>
          </svg>
        </button>
        <div className="header-desktop-navigation" inert={showMenuToggle}>
          <HeaderLinks />
          <div className="header-actions">
            <Button secondary href="#registration">Sign Up</Button>
            <Button arrow={false}>Book A Call</Button>
          </div>
        </div>
        <div id="header-navigation" className="header-navigation" inert={!menuOpen}>
          <div className="header-navigation-content">
            <HeaderLinks onNavigate={() => setMenuOpen(false)} />
            <div className="header-actions" onClick={event => {
              if (event.target instanceof Element && event.target.closest('a[href="#registration"]')) return;
              setMenuOpen(false);
            }}>
              <Button secondary href="#registration">Sign Up</Button>
              <Button secondary href="#program">View Program</Button>
              <Button arrow={false}>Book A Call</Button>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}

const dialTickCount = 128;
const dialTicks = Array.from({ length: dialTickCount }, (_, index) => index * 360 / dialTickCount);

function HeroPhone({ src, position }: { src: string; position: 'first' | 'second' }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const phone = ref.current;
    const hero = phone?.closest('.hero');
    if (!phone || !hero) return;

    const motion = window.matchMedia(
      '(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)',
    );
    const properties = ['--phone-tilt-x', '--phone-tilt-y', '--phone-shift-x', '--phone-shift-y'];
    const reset = () => properties.forEach(property => phone.style.removeProperty(property));
    const clampUnit = (value: number) => Math.min(1, Math.max(0, value));

    const followPointer = (event: globalThis.PointerEvent) => {
      if (!motion.matches || event.pointerType !== 'mouse') return;

      const scene = hero.getBoundingClientRect();
      const zoneStart = scene.left + scene.width * 0.55;
      const { clientX, clientY } = event;
      if (clientX <= zoneStart || clientX > scene.right || clientY < scene.top || clientY > scene.bottom) {
        reset();
        return;
      }

      const bounds = phone.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;

      const dx = clientX - (bounds.left + bounds.width / 2);
      const dy = clientY - (bounds.top + bounds.height / 2);
      const distance = Math.hypot(
        Math.max(0, Math.abs(dx) - bounds.width / 2),
        Math.max(0, Math.abs(dy) - bounds.height / 2),
      );
      const proximity = clampUnit(1 - distance / (scene.width * 0.28));
      const strength = proximity ** 2 * clampUnit((clientX - zoneStart) / 48);
      const x = (clampUnit(dx / bounds.width + 0.5) * 2 - 1) * strength;
      const y = (clampUnit(dy / bounds.height + 0.5) * 2 - 1) * strength;

      phone.style.setProperty('--phone-tilt-x', `${-y * 2}deg`);
      phone.style.setProperty('--phone-tilt-y', `${x * 3}deg`);
      phone.style.setProperty('--phone-shift-x', `${x * 4}px`);
      phone.style.setProperty('--phone-shift-y', `${y * 4}px`);
    };

    window.addEventListener('pointermove', followPointer, { passive: true });
    document.documentElement.addEventListener('pointerleave', reset);
    window.addEventListener('blur', reset);
    window.addEventListener('scroll', reset, { passive: true });
    motion.addEventListener('change', reset);
    return () => {
      window.removeEventListener('pointermove', followPointer);
      document.documentElement.removeEventListener('pointerleave', reset);
      window.removeEventListener('blur', reset);
      window.removeEventListener('scroll', reset);
      motion.removeEventListener('change', reset);
    };
  }, []);

  return (
    <div ref={ref} className={`hero-phone hero-phone-${position}`}>
      <img src={src} alt="" draggable={false} />
    </div>
  );
}

function HeroArtwork() {
  const dial = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const element = dial.current;
    if (!element) return;

    let frame = 0;
    const desktopSound = window.matchMedia('(min-width: 801px) and (hover: hover) and (pointer: fine)');
    const spin = (event: globalThis.PointerEvent) => {
      if (event.pointerType !== 'mouse') return;

      const animations = element.getAnimations({ subtree: true });
      // The entrance already provides the same spin, so do not add a second impulse over it.
      if (animations.some(animation => animation instanceof CSSAnimation && animation.animationName === 'hero-dial-turn' && animation.playState === 'running')) return;

      const drifts = animations.flatMap(animation => {
        if (!(animation instanceof CSSAnimation) || animation.animationName !== 'hero-dial-drift') return [];
        const effect = animation.effect;
        if (!(effect instanceof KeyframeEffect) || !(effect.target instanceof Element)) return [];
        const duration = Number(effect.getTiming().duration);
        const entryAngle = Math.abs(parseFloat(getComputedStyle(effect.target).getPropertyValue('--dial-entry-angle')));
        // The entrance easing starts at 6× its average angular speed (.72 / .12).
        const extraRate = entryAngle * 6 * duration / (360 * 1800);
        return [{ animation, extraRate, duration }];
      });
      if (!drifts.length) return;

      cancelAnimationFrame(frame);
      const start = performance.now();
      const { extraRate, duration } = drifts[0];
      const degreesPerMillisecond = 360 * extraRate / duration;
      const degreesPerTick = 3 * 360 / dialTickCount;
      let tickIndex = -1;

      function decelerate(now: number) {
        const progress = Math.min(1, (now - start) / 1800);
        const impulse = (1 - progress) ** 4;
        drifts.forEach(({ animation, extraRate }) => animation.updatePlaybackRate(1 + extraRate * impulse));
        // Integrate the same fourth-power slowdown used for the rotation above.
        const travelled = degreesPerMillisecond * 1800 * (1 - (1 - progress) ** 5) / 5;
        const nextTick = Math.floor(travelled / degreesPerTick);
        if (desktopSound.matches && nextTick !== tickIndex) {
          playInteractionSound('clock', 2 ** (-(1 + nextTick % 2) / 12));
          tickIndex = nextTick;
        }
        if (progress < 1) frame = requestAnimationFrame(decelerate);
      }

      decelerate(start);
    };

    element.addEventListener('pointerenter', spin);
    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener('pointerenter', spin);
    };
  }, []);

  return (
    <div className="hero-art" aria-hidden="true">
      <svg ref={dial} className="hero-dial" viewBox="0 0 1000 1000">
        <defs>
          <linearGradient id="hero-dial-outer" x2="0" y2="1">
            <stop stopColor="#fff" />
            <stop offset="100%" stopColor="#ffdbc8" />
          </linearGradient>
          <linearGradient id="hero-dial-inner" x2="0" y2="1">
            <stop stopColor="#ff5c2d" />
            <stop offset="50%" stopColor="#ff8d67" />
          </linearGradient>
        </defs>
        <circle cx="500" cy="500" r="499" fill="url(#hero-dial-outer)" />
        <circle cx="500" cy="500" r="427" fill="url(#hero-dial-inner)" />
        <g className="hero-dial-ticks hero-dial-ticks-outer" stroke="#38241d" strokeOpacity=".09" strokeWidth="2">
          {dialTicks.map(angle => (
            <line key={angle} x1="500" y1="11" x2="500" y2="60" transform={`rotate(${angle} 500 500)`} />
          ))}
        </g>
        <g className="hero-dial-ticks hero-dial-ticks-inner" stroke="#fff" strokeOpacity=".85" strokeWidth="1.5">
          {dialTicks.map(angle => (
            <line key={angle} x1="500" y1="90" x2="500" y2="124" transform={`rotate(${angle} 500 500)`} />
          ))}
        </g>
        <circle cx="500" cy="500" r="374" fill="none" stroke="#d9471a" strokeOpacity=".12" />
        <circle className="hero-dial-sound-ring" cx="500" cy="500" r="463" fill="none" stroke="transparent" strokeWidth="72" />
        <circle className="hero-dial-sound-ring" cx="500" cy="500" r="401" fill="none" stroke="transparent" strokeWidth="52" />
      </svg>
      <div className="hero-phones">
        <HeroPhone src={marketSummaryPhone} position="first" />
        <HeroPhone src={btcChartPhone} position="second" />
      </div>
    </div>
  );
}

function HeroWord({ children, order }: { children: string; order: number }) {
  return (
    <span className="hero-word">
      <span style={{ animationDelay: `${90 + order * 85}ms` }}>{children}</span>
    </span>
  );
}

const flatSoundWave = 'M3 12H21';
const stillSoundWave = 'M3 12 C5 16 10 16 12 12 C14 8 19 8 21 12';
const soundWaveSamples = Array.from({ length: 25 }, (_, index) => {
  const position = index / 24;
  return { x: 3 + 18 * position, envelope: Math.sin(Math.PI * position), angle: 2 * Math.PI * position };
});

function SoundWave({ enabled }: { enabled: boolean }) {
  const path = useRef<SVGPathElement>(null);
  const amplitude = useRef(0);
  const phase = useRef(0);

  useEffect(() => {
    const line = path.current;
    if (!line) return;
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    let frame = 0;
    let previousTime: number | undefined;

    function draw(now: number) {
      if (!line) return;
      const elapsed = previousTime === undefined ? 0 : Math.min(now - previousTime, 50);
      previousTime = now;
      const target = enabled ? 4 : 0;
      amplitude.current += (target - amplitude.current) * (1 - Math.exp(-elapsed / 125));

      if (!enabled && amplitude.current <= .035) {
        amplitude.current = 0;
        line.setAttribute('d', flatSoundWave);
        return;
      }

      phase.current = (phase.current + elapsed * .0038) % (2 * Math.PI);
      const points = soundWaveSamples.map(({ x, envelope, angle }) =>
        `${x} ${(12 + amplitude.current * envelope * Math.sin(angle - phase.current)).toFixed(2)}`
      );
      line.setAttribute('d', `M${points.join('L')}`);
      frame = requestAnimationFrame(draw);
    }

    function updateMotion() {
      cancelAnimationFrame(frame);
      previousTime = undefined;
      if (motion.matches) {
        frame = requestAnimationFrame(draw);
      } else {
        amplitude.current = enabled ? 4 : 0;
        line?.setAttribute('d', enabled ? stillSoundWave : flatSoundWave);
      }
    }

    updateMotion();
    motion.addEventListener('change', updateMotion);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener('change', updateMotion);
    };
  }, [enabled]);

  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path ref={path} d={flatSoundWave} stroke="currentColor" strokeWidth="1.4"
        strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SoundToggle() {
  const [soundEnabled, setSoundEnabled] = useState(false);

  function toggleSound() {
    const enabled = !soundEnabled;
    setInteractionSoundEnabled(enabled);
    setSoundEnabled(enabled);
  }

  if (typeof window === 'undefined' || !window.AudioContext) return null;

  return (
    <button className="hero-sound-toggle" type="button" aria-label="Site sound"
      aria-pressed={soundEnabled} onClick={toggleSound}>
      <SoundWave enabled={soundEnabled} />
    </button>
  );
}

export function Hero() {
  return (
    <section className="hero section-grid" id="about">
      <HeroStrings />
      <div className="hero-copy">
        <p className="eyebrow">Structured Trading Education</p>
        <h1>
          <HeroWord order={0}>Trade</HeroWord>{' '}
          <HeroWord order={1}>With</HeroWord>{' '}
          <HeroWord order={2}>Structure.</HeroWord><br />
          <HeroWord order={3}>Think</HeroWord>{' '}
          <HeroWord order={4}>In</HeroWord>{' '}
          <em className="hero-heading-accent">
            <HeroWord order={5}>Systems</HeroWord>
            <span className="hero-stroke hero-stroke-first" aria-hidden="true" />
            <span className="hero-stroke hero-stroke-second" aria-hidden="true" />
          </em>
        </h1>
        <p className="lead">An educational platform focused on market analysis, risk management, and structured trading frameworks.</p>
        <div className="hero-actions">
          <Button accent>See In Action</Button>
          <Button secondary arrow href="#registration">Start The Application</Button>
        </div>
      </div>
      <HeroArtwork />
    </section>
  );
}

const brandLogos = Object.entries(
  import.meta.glob<string>('./assets/brands/*.svg', {
    eager: true,
    query: '?url',
    import: 'default',
  }),
).sort(([first], [second]) => {
  const order = ['Logo Trading view.svg', 'Frame.svg', 'Frame-1.svg', 'Frame-2.svg', 'Frame-3.svg', 'Frame-4.svg', 'Frame-5.svg', 'Layer_1.svg'];
  return order.indexOf(first.split('/').pop() ?? '') - order.indexOf(second.split('/').pop() ?? '');
}).map(([, url]) => url);

function setBrandScrollSpeed(event: PointerEvent<HTMLDivElement> | FocusEvent<HTMLDivElement>) {
  const marquee = event.currentTarget;
  const isHovered = event.type === 'pointerenter' ||
    (event.type !== 'pointerleave' && marquee.matches(':hover'));
  const isFocused = event.type === 'focus' ||
    (event.type !== 'blur' && marquee.matches(':focus-within'));
  const animation = marquee.querySelector('.brand-track')?.getAnimations()[0];
  animation?.updatePlaybackRate(isHovered || isFocused ? 0.5 : 1);
}

export function BrandStrip() {
  return (
    <section className="brand-strip">
      <p>Trusted by fast-growing brands and agencies</p>
      <div
        className="brand-marquee"
        role="img"
        aria-label="Brand logos"
        tabIndex={0}
        onPointerEnter={setBrandScrollSpeed}
        onPointerLeave={setBrandScrollSpeed}
        onFocus={setBrandScrollSpeed}
        onBlur={setBrandScrollSpeed}
      >
        <div className="brand-track" aria-hidden="true">
          {[0, 1].map(copy => (
            <div className="brand-group" key={copy}>
              {brandLogos.map(url => <img key={url} src={url} alt="" />)}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
