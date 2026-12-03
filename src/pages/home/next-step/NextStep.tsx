import { RevealWords } from '../../../shared/RevealWords';
import { Button } from '../../../shared/ui';
import checkCircle from './assets/check-circle.svg';
import phoneInHand from './assets/phone-in-hand.png';
import mobilePhoneInHand from './assets/phone-in-hand-mobile.webp';

export function NextStep() {
  return (
    <section className="next-step section-grid" aria-labelledby="next-step-title">
      <div className="next-step-banner">
        <div className="next-step-copy">
          <span className="next-step-label"><img src={checkCircle} alt="" />Next Step</span>
          <h2 id="next-step-title"><RevealWords text="Ready To Start Learning With Structure?" /></h2>
          <p>Join a program designed to help you build clear thinking, discipline, and consistency in trading.</p>
          <Button secondary arrow href="#registration">Start Learning</Button>
        </div>
        <picture>
          <source media="(max-width: 800px)" srcSet={mobilePhoneInHand} width="681" height="1241" />
          <img className="next-step-phone" src={phoneInHand} alt="" width="1278" height="1146" decoding="async" />
        </picture>
      </div>
    </section>
  );
}
