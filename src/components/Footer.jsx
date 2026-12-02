import React from 'react';
import { Icon } from './Icons';

export const Footer = ({ onSelectCategory, onFilterDestination }) => {
  return (
    <footer className="bg-slate-950 text-slate-400 text-sm py-16 border-t border-slate-900 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-500 via-sky-600 to-emerald-500 flex items-center justify-center text-white">
                <Icon name="compass" className="w-5 h-5 text-white" />
              </div>
              <span className="font-display font-extrabold text-2xl text-white tracking-tight">
                Trip<span className="text-orange-400">Sync</span> India
              </span>
            </div>
            <p className="mt-4 text-xs text-slate-400 leading-relaxed max-w-sm">
              Connecting global travelers with handpicked heritage palaces, Kerala backwaters, tiger safaris, domestic flight packages, and 4x4 rentals across India.
            </p>
            <div className="mt-6 flex items-center gap-4 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5"><Icon name="shield" className="w-4 h-4 text-emerald-400" /> Ministry Vetted</span>
              <span className="inline-flex items-center gap-1.5"><Icon name="check" className="w-4 h-4 text-emerald-400" /> SSL 256-Bit Secure</span>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-display font-bold text-white text-sm mb-4">India Catalog</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#catalog-section" onClick={() => onSelectCategory('hotel')} className="hover:text-white transition-colors">Heritage Palaces & Resorts</a></li>
              <li><a href="#catalog-section" onClick={() => onSelectCategory('tour')} className="hover:text-white transition-colors">Tiger Safaris & Treks</a></li>
              <li><a href="#catalog-section" onClick={() => onSelectCategory('flight')} className="hover:text-white transition-colors">Flight Packages</a></li>
              <li><a href="#catalog-section" onClick={() => onSelectCategory('car')} className="hover:text-white transition-colors">Thar 4x4 & Innova Rentals</a></li>
              <li><a href="#itineraries" className="hover:text-white transition-colors">Curated Itineraries</a></li>
            </ul>
          </div>

          {/* Destinations */}
          <div>
            <h4 className="font-display font-bold text-white text-sm mb-4">Top Destinations</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#catalog-section" onClick={() => onFilterDestination('Goa')} className="hover:text-white transition-colors">Goa Beaches</a></li>
              <li><a href="#catalog-section" onClick={() => onFilterDestination('Kerala')} className="hover:text-white transition-colors">Kerala Backwaters</a></li>
              <li><a href="#catalog-section" onClick={() => onFilterDestination('Rajasthan')} className="hover:text-white transition-colors">Udaipur & Jaipur Palaces</a></li>
              <li><a href="#catalog-section" onClick={() => onFilterDestination('Kashmir')} className="hover:text-white transition-colors">Gulmarg & Srinagar</a></li>
              <li><a href="#catalog-section" onClick={() => onFilterDestination('Andaman')} className="hover:text-white transition-colors">Andaman Coral Islands</a></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-display font-bold text-white text-sm mb-4">Customer Care</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#faqs" className="hover:text-white transition-colors">Help & FAQ Center</a></li>
              <li><a href="#faqs" className="hover:text-white transition-colors">Cancellation Terms</a></li>
              <li><a href="#faqs" className="hover:text-white transition-colors">Permits & Inner Line Info</a></li>
              <li><a href="#faqs" className="hover:text-white transition-colors">24/7 Helpline India</a></li>
              <li><a href="#" className="hover:text-white transition-colors">List Your Indian Property</a></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>© 2026 TripSync India Tourism Industries Inc. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white">Privacy Policy</a>
            <a href="#" className="hover:text-white">Terms of Service</a>
            <a href="#" className="hover:text-white">Incredible India Partner</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
