import React from 'react';
import { Icon } from './Icons';

export const ListingCard = ({ item, formatPrice, isWishlisted, onToggleWishlist, onViewDetails, onBookNow }) => {
  return (
    <div className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group">
      {/* Photo Container */}
      <div className="relative h-60 overflow-hidden cursor-pointer" onClick={onViewDetails}>
        <img
          src={item.image}
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>

        {/* Badges */}
        <div className="absolute top-4 left-4 flex flex-col gap-1.5 items-start">
          <span className="bg-slate-900/80 backdrop-blur-md text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            {item.category}
          </span>
          {item.badge && (
            <span className="bg-amber-400 text-slate-950 text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-sm">
              {item.badge}
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={(e) => onToggleWishlist(item, e)}
          className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 backdrop-blur-md text-slate-700 hover:text-rose-600 flex items-center justify-center shadow-md hover:scale-110 transition-transform"
          title="Save to Wishlist"
        >
          <Icon name={isWishlisted ? "heartFilled" : "heart"} className="w-5 h-5" />
        </button>

        {/* Rating & Rooms */}
        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
          <div className="bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-xl text-xs font-bold text-slate-900 flex items-center gap-1 shadow">
            <Icon name="star" className="w-3.5 h-3.5 text-amber-400" />
            <span>{item.rating}</span>
            <span className="text-slate-400 font-normal">({item.reviewCount})</span>
          </div>
          {item.rooms && item.rooms.length > 0 && (
            <span className="bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-xl shadow">
              {item.rooms.length} room types
            </span>
          )}
        </div>
      </div>

      {/* Details */}
      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1.5">
            <Icon name="mapPin" className="w-3.5 h-3.5 text-sky-600" />
            <span>{item.location}</span>
          </div>

          <h3
            onClick={onViewDetails}
            className="font-display font-bold text-lg text-slate-900 group-hover:text-sky-600 transition-colors line-clamp-1 cursor-pointer"
            title={item.title}
          >
            {item.title}
          </h3>

          <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
            {item.tagline}
          </p>

          <div className="flex flex-wrap gap-1.5 mt-4">
            {item.amenities.slice(0, 3).map((amenity, idx) => (
              <span key={idx} className="bg-slate-100 text-slate-600 text-[11px] font-medium px-2.5 py-1 rounded-lg">
                {amenity}
              </span>
            ))}
            {item.amenities.length > 3 && (
              <span className="text-[11px] text-slate-400 font-semibold px-1 py-1">
                +{item.amenities.length - 3} more
              </span>
            )}
          </div>
        </div>

        {/* Price & Action Row */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-[11px] uppercase font-bold tracking-wider text-slate-400 block">Starting from</span>
            <div className="flex items-baseline gap-1">
              <span className="font-display font-extrabold text-2xl text-slate-900">
                {formatPrice(item.price)}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                /{item.priceUnit}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onViewDetails}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
            >
              Details
            </button>
            <button
              onClick={onBookNow}
              className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs shadow-md shadow-sky-500/20 transition-all hover:scale-105"
            >
              Book Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
