import React from 'react';
import { Icon } from './Icons';
import { DESTINATIONS } from '../data/travelData';

export const Destinations = ({ destinationFilter, onSelectDestination, onReset }) => {
  return (
    <section className="py-16 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
          <div>
            <span className="text-orange-600 text-xs font-bold uppercase tracking-wider">Top Indian Destinations</span>
            <h2 className="font-display text-3xl font-extrabold text-slate-900 mt-1">Iconic Regions of India</h2>
            <p className="text-slate-600 text-sm mt-1">From snow peaks in Kashmir to backwaters in Kerala and sands in Goa.</p>
          </div>
          <button
            onClick={onReset}
            className="mt-4 md:mt-0 text-sm font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1"
          >
            <span>Reset Location Filter</span>
            <Icon name="arrowRight" className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {DESTINATIONS.map((dest) => (
            <div
              key={dest.id}
              onClick={() => onSelectDestination(dest.name)}
              className={`group relative rounded-2xl overflow-hidden cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 ${
                destinationFilter === dest.name ? 'ring-4 ring-orange-500' : ''
              }`}
            >
              <div className="h-56 w-full relative">
                <img
                  src={dest.image}
                  alt={dest.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/30 to-transparent"></div>

                <div className="absolute top-3 right-3 bg-white/20 backdrop-blur-md px-2 py-0.5 rounded-full text-[10px] font-bold text-white">
                  {dest.temperature}
                </div>

                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <span className="text-[10px] font-bold tracking-wider uppercase text-amber-300 block">{dest.tag}</span>
                  <h3 className="font-display font-bold text-lg leading-tight">{dest.name}</h3>
                  <p className="text-[11px] text-slate-300 mt-0.5">{dest.country}</p>
                  <p className="text-[10px] text-slate-400 mt-1 font-medium">{dest.propertiesCount}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
