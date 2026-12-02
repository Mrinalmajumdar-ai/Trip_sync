import React, { useState } from 'react';
import { FAQS } from '../data/travelData';

export const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const toggle = (idx) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section id="faqs" className="py-16 bg-slate-50 border-t border-slate-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="text-sky-600 text-xs font-bold uppercase tracking-wider">Travel Assistance</span>
          <h2 className="font-display text-3xl font-extrabold text-slate-900 mt-1">
            Frequently Asked Questions
          </h2>
          <p className="text-slate-600 text-sm mt-2">
            Everything you need to know about our reservations, guarantees, and travel concierge.
          </p>
        </div>

        <div className="space-y-4">
          {FAQS.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={index} className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden transition-all">
                <button
                  onClick={() => toggle(index)}
                  className="w-full p-5 text-left font-display font-bold text-base text-slate-900 flex items-center justify-between gap-4"
                >
                  <span>{faq.question}</span>
                  <span className={`w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center shrink-0 text-slate-600 transform transition-transform ${isOpen ? 'rotate-180 bg-sky-50 text-sky-600' : ''}`}>
                    ▼
                  </span>
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
