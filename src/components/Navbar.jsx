import React from 'react';
import { Icon } from './Icons';
import { CURRENCIES } from '../data/travelData';

export const Navbar = ({
  currency,
  onCurrencyChange,
  wishlistCount,
  onOpenWishlist,
  selectedCategory,
  onSelectCategory,
  mobileNavOpen,
  setMobileNavOpen,
  currentUser,
  onOpenAuth,
  onOpenAdmin,
  onLogout
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <a href="#" className="flex items-center gap-3 group">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-orange-500 via-sky-600 to-emerald-500 flex items-center justify-center text-white shadow-md shadow-orange-500/20 group-hover:scale-105 transition-transform">
            <Icon name="compass" className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-display font-extrabold text-2xl tracking-tight text-slate-900">
                Trip<span className="text-orange-500">Sync</span>
              </span>
              <span className="text-[11px] font-black uppercase tracking-wider bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded">India</span>
            </div>
            <span className="block text-[10px] tracking-wider uppercase font-semibold text-slate-400 -mt-0.5">
              Incredible India Tourism Portal
            </span>
          </div>
        </a>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold text-slate-600">
          <a
            href="#catalog-section"
            onClick={() => onSelectCategory('all')}
            className={`hover:text-orange-600 transition-colors ${selectedCategory === 'all' ? 'text-orange-600 font-bold' : ''}`}
          >
            All India Stays
          </a>
          <a
            href="#catalog-section"
            onClick={() => onSelectCategory('hotel')}
            className={`hover:text-orange-600 transition-colors ${selectedCategory === 'hotel' ? 'text-orange-600 font-bold' : ''}`}
          >
            Palaces & Resorts
          </a>
          <a
            href="#catalog-section"
            onClick={() => onSelectCategory('tour')}
            className={`hover:text-orange-600 transition-colors ${selectedCategory === 'tour' ? 'text-orange-600 font-bold' : ''}`}
          >
            Tiger Safaris & Treks
          </a>
          <a
            href="#catalog-section"
            onClick={() => onSelectCategory('flight')}
            className={`hover:text-orange-600 transition-colors ${selectedCategory === 'flight' ? 'text-orange-600 font-bold' : ''}`}
          >
            Flight Packages
          </a>
          <a
            href="#catalog-section"
            onClick={() => onSelectCategory('car')}
            className={`hover:text-orange-600 transition-colors ${selectedCategory === 'car' ? 'text-orange-600 font-bold' : ''}`}
          >
            Thar 4x4 & Rentals
          </a>
          <a href="#itineraries" className="hover:text-orange-600 transition-colors">
            India Itineraries
          </a>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-orange-100 text-slate-700 hover:text-orange-700 transition-colors"
          >
            Admin
          </button>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {/* Currency Selector */}
          <select
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value)}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2 px-3 rounded-xl border-none focus:ring-2 focus:ring-orange-500 cursor-pointer transition-colors"
          >
            {Object.keys(CURRENCIES).map(currKey => (
              <option key={currKey} value={currKey}>
                {CURRENCIES[currKey].label}
              </option>
            ))}
          </select>

          {/* Wishlist Button */}
          <button
            onClick={onOpenWishlist}
            className="relative p-2.5 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-600 transition-colors"
            title="Saved Trips"
          >
            <Icon name="heart" className="w-5 h-5" />
            {wishlistCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-md animate-pulse">
                {wishlistCount}
              </span>
            )}
          </button>

          {/* Auth / Account Button */}
          {currentUser ? (
            <div className="hidden sm:flex items-center gap-2">
              <button
                onClick={() => onOpenAuth('account')}
                className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2 px-3.5 rounded-xl transition-colors"
                title="View account & bookings"
              >
                <span className="w-5 h-5 rounded-full bg-orange-500 text-white flex items-center justify-center text-[11px] font-extrabold">
                  {currentUser.name?.charAt(0).toUpperCase()}
                </span>
                <span>{currentUser.name?.split(' ')[0]}</span>
              </button>
              <button
                onClick={onLogout}
                className="p-2 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 transition-colors"
                title="Sign Out"
              >
                <Icon name="logOut" className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <button
                onClick={() => onOpenAuth('login')}
                className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold py-2.5 px-3.5 rounded-xl transition-all"
              >
                <Icon name="user" className="w-4 h-4" />
                <span>Log In</span>
              </button>
              <button
                onClick={() => onOpenAuth('signup')}
                className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2.5 px-3.5 rounded-xl transition-all"
              >
                <span>Sign Up</span>
              </button>
            </div>
          )}

          {/* Primary CTA */}
          <a
            href="#catalog-section"
            className="hidden md:inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold py-2.5 px-5 rounded-xl shadow-md shadow-orange-500/20 hover:shadow-lg transition-all"
          >
            <span>Explore India</span>
            <Icon name="arrowRight" className="w-4 h-4" />
          </a>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            className="lg:hidden p-2.5 rounded-xl bg-slate-100 text-slate-700"
          >
            <Icon name={mobileNavOpen ? "x" : "menu"} className="w-5 h-5" />
          </button>
        </div>
      </div>

      {mobileNavOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-6 py-5 space-y-3">
          <a href="#catalog-section" onClick={() => { onSelectCategory('all'); setMobileNavOpen(false); }} className="block py-2 font-medium text-slate-700">All India Catalog</a>
          <a href="#catalog-section" onClick={() => { onSelectCategory('hotel'); setMobileNavOpen(false); }} className="block py-2 font-medium text-slate-700">Heritage Palaces & Resorts</a>
          <a href="#catalog-section" onClick={() => { onSelectCategory('tour'); setMobileNavOpen(false); }} className="block py-2 font-medium text-slate-700">Tiger Safaris & Expeditions</a>
          <a href="#catalog-section" onClick={() => { onSelectCategory('flight'); setMobileNavOpen(false); }} className="block py-2 font-medium text-slate-700">Flight Combos</a>
          <a href="#catalog-section" onClick={() => { onSelectCategory('car'); setMobileNavOpen(false); }} className="block py-2 font-medium text-slate-700">Car & Bike Rentals</a>
          <a href="#itineraries" onClick={() => setMobileNavOpen(false)} className="block py-2 font-medium text-slate-700">Curated Indian Itineraries</a>
          <button
            type="button"
            onClick={() => { onOpenAdmin(); setMobileNavOpen(false); }}
            className="block w-full text-left py-2 font-bold text-orange-600"
          >
            Admin Dashboard & Add Hotel/Room
          </button>
          <div className="pt-2 border-t border-slate-100">
            {currentUser ? (
              <div className="flex items-center justify-between gap-2">
                <button
                  onClick={() => { onOpenAuth('account'); setMobileNavOpen(false); }}
                  className="flex-1 text-left py-2 font-bold text-slate-900"
                >
                  Account ({currentUser.name})
                </button>
                <button
                  onClick={() => { onLogout(); setMobileNavOpen(false); }}
                  className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-bold"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => { onOpenAuth('login'); setMobileNavOpen(false); }}
                  className="py-2.5 rounded-xl bg-slate-100 text-slate-900 text-sm font-bold"
                >
                  Log In
                </button>
                <button
                  onClick={() => { onOpenAuth('signup'); setMobileNavOpen(false); }}
                  className="py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
