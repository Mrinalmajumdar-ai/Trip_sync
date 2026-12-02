import React, { useState } from 'react';
import { Icon } from './Icons';

export const Hero = ({ onSearch, onTagSelect }) => {
  const [tab, setTab] = useState('hotel');
  const [destination, setDestination] = useState('');
  const [checkInDate, setCheckInDate] = useState('2026-12-10');
  const [checkOutDate, setCheckOutDate] = useState('2026-12-14');
  const [guests, setGuests] = useState(2);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(tab, destination, { checkInDate, checkOutDate, guests });
  };

  return (
    <section className="relative min-h-[640px] lg:min-h-[700px] flex items-center justify-center bg-slate-900 overflow-hidden">
      <img
        src="https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=2000&q=80"
        alt="Incredible India Tourism & Palaces"
        className="absolute inset-0 w-full h-full object-cover opacity-60 scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/45 via-slate-900/60 to-slate-950/80"></div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-12 pb-20">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs md:text-sm font-semibold mb-6">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          <span>Discover Incredible India • Verified Luxury & Heritage Tourism</span>
        </div>

        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold text-white tracking-tight leading-[1.15] mb-6">
          Experience The Magic Of <br className="hidden sm:inline" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-200 to-emerald-300">
            Incredible India
          </span>
        </h1>

        <p className="text-slate-200 text-base sm:text-lg max-w-2xl mx-auto mb-10 leading-relaxed font-normal">
          Book floating marble palaces in Udaipur, Kerala backwater houseboats, Gulmarg alpine ski chalets, Ranthambore tiger safaris, and Goa beach retreats.
        </p>

        {/* Search Panel Card */}
        <div className="bg-white/95 backdrop-blur-md rounded-3xl p-4 sm:p-6 shadow-2xl max-w-4xl mx-auto border border-white/60 text-left">
          <div className="flex border-b border-slate-200/80 pb-3 mb-5 gap-2 overflow-x-auto">
            {[
              { id: 'hotel', label: 'Palaces & Resorts', icon: 'hotel' },
              { id: 'tour', label: 'Safaris & Treks', icon: 'tour' },
              { id: 'flight', label: 'Flight Combos', icon: 'plane' },
              { id: 'car', label: 'Thar & Car Rentals', icon: 'car' }
            ].map(t => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
                  tab === t.id
                    ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon name={t.icon} className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 focus-within:ring-2 focus-within:ring-orange-500">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Indian Destination / State
              </label>
              <div className="flex items-center gap-2 mt-1">
                <Icon name="mapPin" className="w-4 h-4 text-orange-600 shrink-0" />
                <input
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder={tab === 'car' ? "Pickup City (e.g. Goa, Manali)" : "Where in India? (e.g. Udaipur, Kerala)"}
                  className="w-full bg-transparent text-sm font-semibold text-slate-800 focus:outline-none placeholder:text-slate-400 placeholder:font-normal"
                />
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 focus-within:ring-2 focus-within:ring-orange-500">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {tab === 'tour' ? 'Departure Date' : tab === 'car' ? 'Pickup Date' : 'Check-In'}
              </label>
              <div className="flex items-center gap-2 mt-1">
                <Icon name="calendar" className="w-4 h-4 text-orange-600 shrink-0" />
                <input
                  type="date"
                  value={checkInDate}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  className="w-full bg-transparent text-sm font-semibold text-slate-800 focus:outline-none"
                />
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 focus-within:ring-2 focus-within:ring-orange-500">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {tab === 'tour' ? 'Return Date' : tab === 'car' ? 'Return Date' : 'Check-Out'}
              </label>
              <div className="flex items-center gap-2 mt-1">
                <Icon name="calendar" className="w-4 h-4 text-orange-600 shrink-0" />
                <input
                  type="date"
                  value={checkOutDate}
                  onChange={(e) => setCheckOutDate(e.target.value)}
                  className="w-full bg-transparent text-sm font-semibold text-slate-800 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col justify-between gap-2">
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Travelers
                </label>
                <div className="flex items-center justify-between mt-1">
                  <div className="flex items-center gap-2">
                    <Icon name="users" className="w-4 h-4 text-orange-600" />
                    <span className="text-sm font-semibold text-slate-800">{guests} Guest{guests > 1 ? 's' : ''}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setGuests(Math.max(1, guests - 1))}
                      className="w-6 h-6 rounded-lg bg-white border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-100 flex items-center justify-center"
                    >
                      -
                    </button>
                    <button
                      type="button"
                      onClick={() => setGuests(guests + 1)}
                      className="w-6 h-6 rounded-lg bg-white border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-100 flex items-center justify-center"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm py-3 rounded-2xl shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
              >
                <Icon name="search" className="w-4 h-4" />
                <span>Search {tab === 'hotel' ? 'Palaces' : tab === 'tour' ? 'Safaris' : tab === 'flight' ? 'Packages' : 'Vehicles'}</span>
              </button>
            </div>
          </form>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-300">
          <span className="font-semibold text-white">Popular Search:</span>
          {['Goa', 'Kerala', 'Rajasthan', 'Kashmir', 'Himachal', 'Andaman'].map((spot) => (
            <button
              key={spot}
              onClick={() => onTagSelect(spot)}
              className="bg-white/15 hover:bg-white/30 text-white px-3 py-1 rounded-full backdrop-blur-sm transition-colors border border-white/10"
            >
              {spot}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
