import { RevealWords } from '../../../shared/RevealWords';
import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import mark from './registration-mark.svg';

const dialingCodes = [
  { country: 'Poland', flag: '🇵🇱', code: '+48' },
  { country: 'Romania', flag: '🇷🇴', code: '+40' },
  { country: 'Ukraine', flag: '🇺🇦', code: '+380' },
  { country: 'Canada', flag: '🇨🇦', code: '+1' },
  { country: 'United States', flag: '🇺🇸', code: '+1' },
  { country: 'United Kingdom', flag: '🇬🇧', code: '+44' },
];

function RegistrationArtwork() {
  const artwork = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = artwork.current;
    if (!element || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < .35) return;
      element.dataset.orbitActive = 'true';
      observer.disconnect();
    }, { threshold: .35 });

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={artwork} className="registration-copy">
      <p>Turn Market Noise<br />Into Structured<br />Decisions.</p>
      <div className="registration-orbit" aria-hidden="true" />
    </div>
  );
}

function RegistrationForm({ modal = false }: { modal?: boolean }) {
  const [country, setCountry] = useState(0);
  const { flag, code } = dialingCodes[country];

  return (
    <form className="registration-form" onSubmit={event => event.preventDefault()}>
      {modal ? <img className="registration-modal-mark" src={mark} alt="" /> : <span className="form-badge">Form Registration</span>}
      <h2 id={modal ? "registration-modal-title" : "registration-title"}><RevealWords text="Get" />{' '}<em className="heading-accent"><RevealWords text="Started" start={1} /></em></h2>
      <p className="registration-intro">Welcome to Invoryx — Let’s get started</p>
      <div className="registration-fields">
        <label className="registration-field">
          <input name="firstName" autoComplete="given-name" placeholder=" " required />
          <span>Enter your first name</span>
        </label>
        <label className="registration-field">
          <input name="lastName" autoComplete="family-name" placeholder=" " required />
          <span>Enter your last name</span>
        </label>
        <label className="registration-field">
          <input type="email" name="email" autoComplete="email" placeholder=" " required />
          <span>Enter your email</span>
        </label>
        <div className="registration-field phone-field">
          <div className="registration-country">
            <span aria-hidden="true">{flag}</span>
            <select aria-label="Country calling code" value={country} onChange={event => setCountry(Number(event.target.value))}>
              {dialingCodes.map(({ country, code }, index) => <option value={index} key={country}>{country} ({code})</option>)}
            </select>
          </div>
          <span className="registration-code" aria-hidden="true">{code}</span>
          <input type="tel" name="phone" aria-label="Phone number" autoComplete="tel-national" placeholder=" " required />
        </div>
      </div>
      <label className="terms-check">
        <input type="checkbox" required />
        <span>I have read and agreed with the <a href="#terms">Terms of Use</a> and <a href="#privacy">Privacy Policy</a>.</span>
      </label>
      <button className="button button-accent" type="submit">Registration</button>
    </form>
  );
}

export function Registration() {
  return (
    <section className="registration section-grid" id="registration" aria-labelledby="registration-title">
      <RegistrationArtwork />
      <RegistrationForm />
    </section>
  );
}

export function RegistrationDialog({ dialogRef, onClose }: {
  dialogRef: RefObject<HTMLDialogElement | null>;
  onClose: (animated?: boolean) => void;
}) {
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    function preventPageScroll(event: Event) {
      // Keep native gestures inside form controls, including the country selector.
      if (event.target instanceof Element && event.target.closest('select')) return;
      if (event.cancelable) event.preventDefault();
    }

    dialog.addEventListener('wheel', preventPageScroll, { passive: false });
    dialog.addEventListener('touchmove', preventPageScroll, { passive: false });
    return () => {
      dialog.removeEventListener('wheel', preventPageScroll);
      dialog.removeEventListener('touchmove', preventPageScroll);
    };
  }, [dialogRef]);

  return (
    <dialog
      className="registration-modal"
      ref={dialogRef}
      aria-labelledby="registration-modal-title"
      data-lenis-prevent
      onCancel={event => {
        event.preventDefault();
        onClose();
      }}
      onClick={event => {
        if (event.target === event.currentTarget) onClose();
        if (event.target instanceof Element && event.target.closest('.terms-check a')) onClose(false);
      }}
    >
      <div className="registration-modal-panel">
        <button className="button button-accent registration-modal-close" type="button" aria-label="Close registration" autoFocus onClick={() => onClose()}>
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
        <RegistrationArtwork />
        <RegistrationForm modal />
      </div>
    </dialog>
  );
}
