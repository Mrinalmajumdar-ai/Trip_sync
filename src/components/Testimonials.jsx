import React from 'react';
import { Icon } from './Icons';
import { TESTIMONIALS } from '../data/travelData';

export const Testimonials = () => {
  return (
    <section className="py-16 bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-sky-600 text-xs font-bold uppercase tracking-wider">Social Proof</span>
          <h2 className="font-display text-3xl font-extrabold text-slate-900 mt-1">
            Trusted by Over 150,000 Global Travelers
          </h2>
          <p className="text-slate-600 text-sm mt-2">
            Read authentic stories from verified travelers who explored the world with TripSync.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {TESTIMONIALS.map(t => (
            <div key={t.id} className="bg-slate-50 p-6 rounded-3xl border border-slate-200/80 flex flex-col justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="flex items-center gap-1 text-amber-400 mb-4">
                  {[...Array(t.rating)].map((_, i) => (
                    <Icon key={i} name="star" className="w-4 h-4" />
                  ))}
                </div>
                <h4 className="font-display font-bold text-base text-slate-900 mb-2">"{t.title}"</h4>
                <p className="text-sm text-slate-600 leading-relaxed italic">
                  "{t.comment}"
                </p>
              </div>

              <div className="flex items-center gap-3 mt-6 pt-4 border-t border-slate-200">
                <img src={t.avatar} alt={t.name} className="w-11 h-11 rounded-full object-cover ring-2 ring-sky-500/20" />
                <div>
                  <h5 className="font-bold text-sm text-slate-900">{t.name}</h5>
                  <p className="text-xs text-slate-500">{t.role}</p>
                  <span className="text-[10px] text-emerald-600 font-semibold block">{t.location}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
