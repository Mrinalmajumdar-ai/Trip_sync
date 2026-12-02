import React from 'react';
import { Icon } from './Icons';

export const BookingReceiptModal = ({ data, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
      {/* Clickable Backdrop Overlay */}
      <div
        className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Centering & Scroll Wrapper */}
      <div
        className="flex min-h-full items-center justify-center p-4 text-center sm:p-6"
        onClick={onClose}
      >
        {/* Modal Card Content */}
        <div
          className="relative w-full max-w-lg transform overflow-hidden rounded-3xl bg-white text-center shadow-2xl transition-all border border-slate-100 p-8 my-8"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-3xl flex items-center justify-center mx-auto mb-4">
            <Icon name="check" className="w-8 h-8" />
          </div>

          <span className="bg-emerald-50 text-emerald-700 text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
            Booking Confirmed
          </span>

          <h2 className="font-display font-extrabold text-2xl text-slate-900 mt-2">
            Padharo Mhare Desh! 🙏
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Your Indian holiday voucher and itemized invoice has been dispatched to <strong>{data.guestEmail}</strong>.
          </p>

          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 text-left my-6 space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200 text-xs">
              <span className="font-bold text-slate-400 uppercase tracking-wider">Confirmation Ref</span>
              <span className="font-mono font-extrabold text-orange-600 text-sm bg-orange-50 px-2.5 py-0.5 rounded-lg border border-orange-200">
                {data.refCode}
              </span>
            </div>

            <div>
              <span className="text-[11px] text-slate-400 font-semibold block">Experience</span>
              <h4 className="font-bold text-sm text-slate-900">{data.item.title}</h4>
              {data.roomName && (
                <p className="text-xs font-semibold text-orange-600 mt-0.5">Room: {data.roomName}</p>
              )}
              <p className="text-xs text-slate-500">{data.item.location}</p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-200">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase">Lead Guest</span>
                <p className="font-bold text-slate-800">{data.guestName}</p>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase">Party Size</span>
                <p className="font-bold text-slate-800">{data.guestCount} Guest{data.guestCount > 1 ? 's' : ''}</p>
              </div>
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-slate-200 text-xs">
              <span className="font-bold text-slate-700">Total Amount Reserved</span>
              <span className="font-display font-extrabold text-base text-emerald-600">
                {data.currencySymbol}{data.grandTotal.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => window.print()}
              className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-100"
            >
              Print Voucher
            </button>
            <button
              onClick={onClose}
              className="flex-1 py-3 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 shadow-md"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
