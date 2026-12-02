import { RevealWords } from '../../../shared/RevealWords';
import { Button } from '../../../shared/ui';
import checkCircle from './assets/check-circle.svg';
import phoneInHand from './assets/phone-in-hand.png';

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
        <img className="next-step-phone" src={phoneInHand} alt="" loading="lazy" />
      </div>
    </section>
  );
}
