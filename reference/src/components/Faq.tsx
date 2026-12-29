import { useState } from "react";
import faqJson from "../data/faq.json";

interface FaqItem {
  id: string;
  topic: string;
  question: string;
  answer: string;
}

const FAQS = faqJson.faqs as FaqItem[];

export default function Faq() {
  const [openId, setOpenId] = useState<string | null>(null);
  return (
    <div className="faq-list" data-testid="faq-list">
      {FAQS.map((item) => {
        const open = openId === item.id;
        return (
          <div className="faq-item" key={item.id} data-testid={`faq-${item.id}`}>
            <h3 className="faq-heading">
              <button
                type="button"
                className="faq-question"
                id={`faq-button-${item.id}`}
                aria-expanded={open}
                aria-controls={`faq-panel-${item.id}`}
                onClick={() => setOpenId(open ? null : item.id)}
              >
                <span className="faq-question__topic">{item.topic}</span>
                <span className="faq-question__text">{item.question}</span>
                <span className="faq-question__icon" aria-hidden="true">{open ? "−" : "+"}</span>
              </button>
            </h3>
            <div
              id={`faq-panel-${item.id}`}
              className="faq-answer"
              role="region"
              aria-labelledby={`faq-button-${item.id}`}
              hidden={!open}
            >
              <p>{item.answer}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
