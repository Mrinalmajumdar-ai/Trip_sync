import React, { useState } from 'react';
import { Icon } from './Icons';
import { TRAVEL_ITINERARIES } from '../data/travelData';

export const Itineraries = ({
  itineraries = TRAVEL_ITINERARIES,
  forceExpanded = false,
  onDownloadItinerary
}) => {
  const [showAll, setShowAll] = useState(forceExpanded);
  const expanded = forceExpanded || showAll;
  const displayedItineraries = expanded ? itineraries : itineraries.slice(0, 6);

  return (
    <section id="itineraries" className="py-16 bg-slate-50 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-sky-600 text-xs font-bold uppercase tracking-wider">Expert Multi-Day Journeys ({itineraries.length} Routes)</span>
          <h2 className="font-display text-3xl font-extrabold text-slate-900 mt-1">
            Ready-Made Travel Itineraries
          </h2>
          <p className="text-slate-600 text-sm mt-2">
            Take the guesswork out of vacation planning. Every day is carefully scheduled with accommodations, transfers, and excursions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {displayedItineraries.map(itin => (
            <div key={itin.id} className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-slate-100 flex flex-col">
              <div className="h-48 relative overflow-hidden">
                <img src={itin.image} alt={itin.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full">
                  {itin.duration}
                </div>
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <span className="text-[11px] font-semibold text-cyan-300">{itin.destinations}</span>
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-bold text-sky-600 uppercase tracking-wider">{itin.style}</span>
                  <h3 className="font-display font-bold text-lg text-slate-900 mt-1 mb-4 leading-tight">{itin.title}</h3>

                  <div className="space-y-2 border-t border-slate-100 pt-4">
                    {itin.days.slice(0, 4).map((d, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-600">
                        <span className="font-bold text-sky-600 bg-sky-50 px-1.5 py-0.5 rounded">Day {d.day}</span>
                        <span className="line-clamp-1">{d.title}</span>
                      </div>
                    ))}
                    {itin.days.length > 4 && (
                      <span className="text-[11px] text-slate-400 font-medium block pt-1">+ {itin.days.length - 4} more days planned</span>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => onDownloadItinerary(itin)}
                  className="mt-6 w-full py-2.5 rounded-xl bg-slate-100 hover:bg-sky-50 text-slate-800 hover:text-sky-600 font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>Download Complete Itinerary</span>
                  <Icon name="arrowRight" className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {itineraries.length > 6 && (
          <div className="text-center mt-10">
            <button
              type="button"
              onClick={() => setShowAll(!expanded)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all"
            >
              <span>{expanded ? 'Show Fewer Itineraries' : `Explore All ${itineraries.length} Pan-India Itineraries`}</span>
              <Icon name="arrowRight" className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
