import React from 'react';
import { Icon } from './Icons';

export const WishlistDrawer = ({ wishlist, formatPrice, onClose, onRemove, onBook }) => {
  const totalEstimated = wishlist.reduce((acc, curr) => acc + curr.price, 0);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
      {/* Clickable Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div
          className="w-screen max-w-md bg-white shadow-2xl flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Icon name="heartFilled" className="w-5 h-5 text-rose-500" />
              <h3 className="font-display font-extrabold text-lg text-white">Saved India Trips</h3>
              <span className="bg-slate-800 text-xs font-bold px-2 py-0.5 rounded-full text-slate-300">
                {wishlist.length}
              </span>
            </div>
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-white" title="Close drawer">
              <Icon name="x" className="w-5 h-5" />
            </button>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {wishlist.length > 0 ? (
              wishlist.map(item => (
                <div key={item.id} className="flex gap-3 p-3 rounded-2xl border border-slate-200 hover:shadow-sm bg-white">
                  <img src={item.image} alt={item.title} className="w-20 h-20 rounded-xl object-cover shrink-0" />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-1">
                        <h4 className="font-bold text-xs text-slate-900 truncate" title={item.title}>{item.title}</h4>
                        <button onClick={() => onRemove(item)} className="text-slate-400 hover:text-rose-600" title="Remove">
                          <Icon name="x" className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">{item.location}</p>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-display font-extrabold text-sm text-slate-900">
                        {formatPrice(item.price)}
                        <span className="text-[10px] text-slate-400 font-normal">/{item.priceUnit}</span>
                      </span>
                      <button
                        onClick={() => onBook(item)}
                        className="bg-orange-500 hover:bg-orange-600 text-white text-[11px] font-bold px-3 py-1 rounded-lg"
                      >
                        Book
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-20 text-slate-400">
                <Icon name="heart" className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="text-sm font-semibold text-slate-600">Your wishlist is empty</p>
                <p className="text-xs text-slate-400 mt-1">Save your dream Indian palaces or adventures to view them here.</p>
              </div>
            )}
          </div>

          {/* Footer */}
          {wishlist.length > 0 && (
            <div className="p-6 bg-slate-50 border-t border-slate-200">
              <div className="flex justify-between items-center mb-4 text-xs font-bold text-slate-700">
                <span>Estimated Total (Base)</span>
                <span className="text-base font-display font-extrabold text-slate-900">{formatPrice(totalEstimated)}</span>
              </div>
              <button
                onClick={() => {
                  onClose();
                  const target = document.getElementById('catalog-section');
                  if (target) target.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 rounded-xl"
              >
                Continue Browsing India
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
