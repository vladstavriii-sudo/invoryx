import { RevealWords } from '../../../shared/RevealWords';
import { Logo, Button } from '../../../shared/ui';

export function Footer() {
  return (
    <footer className="site-footer section-grid" id="contact">
      <div className="footer-cta">
        <p className="eyebrow footer-badge">Discipline Over Hype</p>
        <h2><RevealWords text="Systematic Traders" /><br /><RevealWords text="Are Built —" start={2} />{' '}<em className="heading-accent"><RevealWords text="Not Born." start={5} /></em></h2>
        <p>We don’t teach predictions. We teach structure, risk control, and decision-making frameworks that scale.</p>
        <Button arrow={false} href="#registration">Book An Intro Call</Button>
      </div>
      <div className="footer-bottom">
        <div className="footer-brand-row">
          <Logo />
          <div className="footer-socials" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M22 7.1a2.8 2.8 0 0 0-2-2c-1.8-.5-8-.5-8-.5s-6.2 0-8 .5a2.8 2.8 0 0 0-2 2c-.5 1.8-.5 4.9-.5 4.9s0 3.1.5 4.9a2.8 2.8 0 0 0 2 2c1.8.5 8 .5 8 .5s6.2 0 8-.5a2.8 2.8 0 0 0 2-2c.5-1.8.5-4.9.5-4.9s0-3.1-.5-4.9ZM10 15.3V8.7l5.7 3.3Z" /></svg>
            <svg viewBox="0 0 24 24"><path d="M18.9 2h3.2l-7 8 8.2 12h-6.4l-5.1-7.4L5.4 22H2.2l8.1-9.3L2.4 2h6.5l4.6 6.7Zm-1.1 18h1.8L7.8 4H5.9Z" /></svg>
            <svg viewBox="0 0 24 24"><path d="M19.7 5.2a18 18 0 0 0-4.3-1.4l-.5 1a16 16 0 0 0-5.8 0l-.5-1a18 18 0 0 0-4.3 1.4C1.6 9.2.9 13.1 1.2 17a18 18 0 0 0 5.3 2.7l1.2-1.9-1.8-.9.4-.3a13.6 13.6 0 0 0 11.4 0l.4.3-1.8.9 1.2 1.9a18 18 0 0 0 5.3-2.7c.4-4.5-.8-8.3-3.1-11.8ZM8.5 14.8c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Zm7 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Z" /></svg>
          </div>
        </div>
        <div className="footer-disclaimer">
          <p>Trading and investing involve significant risk. Many individuals may lose part or all of their capital when participating in financial markets. All content provided on this website is for informational and educational purposes only and should not be interpreted as financial, investment, or legal advice. Invoryx does not provide brokerage services, investment management, or personalized financial recommendations. Any decision to buy, sell, hold, or trade financial instruments — including stocks, indices, commodities, forex, cryptocurrencies, or derivatives — involves risk and should be made based on independent research and, where appropriate, consultation with a licensed financial professional.</p>
          <p>Past performance is not indicative of future results. Educational examples, case studies, and illustrative charts shown on this website are for demonstration purposes only and do not represent actual trading accounts. Testimonials appearing on this website reflect individual experiences and opinions and may not be representative of other users. They do not constitute a guarantee of future performance or financial success. Invoryx does not have access to students’ brokerage accounts or private financial records and does not track or verify individual trading results.</p>
          <p>Charts and market visualizations displayed on this website may reference TradingView®. TradingView® is a registered trademark of TradingView, Inc. Invoryx is not affiliated with TradingView®, nor with any third-party data providers referenced on this website.</p>
          <p>Market data, where displayed, may be sourced from third-party providers and is presented “as is.” All information should be independently verified before being used for trading or investment decisions.</p>
          <p>This summary does not constitute the full disclaimer. Please review our complete Disclaimer and Terms of Use for additional important information.</p>
        </div>
        <div className="footer-links">
          <a href="#privacy" id="privacy">Privacy Policy</a>
          <span>© 2026 Invoryx. All rights reserved.</span>
          <a href="#terms" id="terms">Terms of Service</a>
        </div>
      </div>
    </footer>
  );
}
