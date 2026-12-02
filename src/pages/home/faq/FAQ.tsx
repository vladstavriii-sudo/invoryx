import { RevealWords } from '../../../shared/RevealWords';
import { useState } from 'react';
import { Arrow } from '../../../shared/ui';

const questions = [
  ['Is this program suitable for beginners?', 'Yes. The curriculum is structured step by step, starting from core market foundations and progressing toward execution and system development. No prior trading experience is required.'],
  ['Is this financial advice?', 'No. Invoryx provides educational content and frameworks. It does not provide personalized financial recommendations.'],
  ['Do you provide trading signals?', 'No. The program teaches a structured process for analysis and decision-making rather than predictions or signals.'],
  ['What makes this different from other trading courses?', 'The curriculum focuses on structure, risk control, and repeatable decision-making frameworks.'],
  ['What markets does the program cover?', 'The learning framework is designed to help you analyze market behavior across different financial markets.'],
  ['Do you guarantee profitability?', 'No. Trading involves risk, and past performance does not guarantee future results.'],
  ['How long does it take to complete the program?', 'The curriculum is designed to be completed step by step at a pace that supports consistent learning.'],
  ['Is there ongoing support?', 'Book an intro call and our team can explain the learning process and available support.'],
];

export function FAQ() {
  const [activeQuestion, setActiveQuestion] = useState<number | null>(null);

  return (
    <section className="faq-section section-grid" id="faq" aria-labelledby="faq-title">
      <header className="section-title faq-heading">
        <span className="faq-label">FAQ</span>
        <h2 id="faq-title"><RevealWords text="Common" />{' '}<em className="heading-accent"><RevealWords text="Questions" start={1} /></em></h2>
      </header>
      <h3 className="faq-subheading" id="faq-program-title"><RevealWords text="Before You Get Started" /></h3>
      <div className="faq-list" role="group" aria-labelledby="faq-program-title">
        {questions.map(([question, answer], index) => {
          const open = activeQuestion === index;
          const answerId = `faq-answer-${index}`;
          return (
            <div className="faq-item" key={question}>
              <button
                className="faq-question"
                type="button"
                aria-expanded={open}
                aria-controls={answerId}
                onClick={() => setActiveQuestion(current => current === index ? null : index)}
              >
                {question}
                <span className="faq-toggle" aria-hidden="true"><span className="faq-toggle-icon" /></span>
              </button>
              <div className="faq-answer" id={answerId} data-open={open} aria-hidden={!open}>
                <div className="faq-answer-inner"><p>{answer}</p></div>
              </div>
            </div>
          );
        })}
        <a className="faq-contact button button-accent" href="#contact">
          Still Have Questions? <Arrow />
        </a>
      </div>
    </section>
  );
}
