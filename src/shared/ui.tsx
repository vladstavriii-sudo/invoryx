import type React from 'react';
import logoIcon from './assets/logo.svg';

export function Logo() {
  return <a className="logo" href="#top" aria-label="Invoryx home"><img className="logo-symbol-img" src={logoIcon} alt="" /><span className="logo-wordmark">Invoryx</span></a>;
}

export function Arrow() {
  return (
    <svg className="arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 12h17m-7-7 7 7-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type ButtonProps = {
  children: React.ReactNode;
  secondary?: boolean;
  accent?: boolean;
  arrow?: boolean;
  href?: string;
};

export function Button({ children, secondary = false, accent = false, arrow = !secondary && !accent, href = '#contact' }: ButtonProps) {
  const variant = secondary ? 'light' : accent ? 'accent' : 'dark';

  return (
    <a className={`button button-${variant}${arrow ? " button-with-arrow" : ""}`} href={href}>
      {children}
      {arrow && <Arrow />}
    </a>
  );
}
