import React, { useState, useEffect } from 'react';
import { Icon } from './Icons';
import { getRoomInventory } from '../services/api';

export const DetailsModal = ({
  item,
  checkInDate = '',
  checkOutDate = '',
  formatPrice,
  isWishlisted,
  onToggleWishlist,
  onClose,
  onBookNow
}) => {
  const [activeImg, setActiveImg] = useState(item.image);
  const [liveRooms, setLiveRooms] = useState(item.rooms || []);
  const [activeHolds, setActiveHolds] = useState(0);
  const [loadingInventory, setLoadingInventory] = useState(item.type === 'hotel');
  const [inventoryError, setInventoryError] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState(() => {
    const firstAvail = (item.rooms || []).find(r => r.availableRooms > 0);
    return (firstAvail || item.rooms?.[0])?.id || '';
  });

  const refreshInventory = async () => {
    if (item.type !== 'hotel') return;
    setLoadingInventory(true);
    setInventoryError('');
    try {
      const inv = await getRoomInventory(item.id, { checkIn: checkInDate, checkOut: checkOutDate });
      if (inv?.rooms?.length) {
        setLiveRooms(inv.rooms);
        setActiveHolds(inv.activeHolds || 0);
        setSelectedRoomId((prev) => {
          const current = inv.rooms.find(r => r.id === prev);
          if (current && current.availableRooms > 0) return prev;
          return (inv.rooms.find(r => r.availableRooms > 0) || inv.rooms[0]).id;
        });
      }
    } catch (err) {
      setInventoryError(err.message || 'Unable to verify live room inventory.');
    } finally {
      setLoadingInventory(false);
    }
  };

  useEffect(() => {
    refreshInventory();
  }, [item.id, checkInDate, checkOutDate]);

  const selectedRoom = liveRooms.find(r => r.id === selectedRoomId) || liveRooms[0] || null;
  const activePrice = selectedRoom ? selectedRoom.price : item.price;
  const isHotel = item.type === 'hotel' && liveRooms.length > 0;
  const allRoomsSoldOut = isHotel && liveRooms.every(r => (r.availableRooms ?? 0) <= 0);
  const selectedSoldOut = isHotel && (selectedRoom?.availableRooms ?? 0) <= 0;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
      {/* Clickable Backdrop Overlay */}
      <div
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity"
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
          className="relative w-full max-w-3xl transform overflow-hidden rounded-3xl bg-white text-left shadow-2xl transition-all border border-slate-100 my-8"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Gallery Header */}
          <div className="relative h-72 sm:h-80 bg-slate-900">
            <img src={activeImg} alt={item.title} className="w-full h-full object-cover" />
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-slate-900/70 text-white hover:bg-slate-900 flex items-center justify-center transition-colors"
              title="Close modal"
            >
              <Icon name="x" className="w-5 h-5" />
            </button>

            <button
              onClick={onToggleWishlist}
              className="absolute top-4 right-16 w-10 h-10 rounded-full bg-slate-900/70 text-white hover:bg-slate-900 flex items-center justify-center transition-colors"
              title="Save to Wishlist"
            >
              <Icon name={isWishlisted ? "heartFilled" : "heart"} className="w-5 h-5" />
            </button>

            {item.gallery && item.gallery.length > 1 && (
              <div className="absolute bottom-4 left-4 flex gap-2">
                {item.gallery.map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    onClick={() => setActiveImg(img)}
                    alt="Thumbnail"
                    className={`w-14 h-10 rounded-lg object-cover cursor-pointer border-2 shadow-md ${activeImg === img ? 'border-orange-500 scale-105' : 'border-white/60 opacity-80'}`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Modal Body */}
          <div className="p-6 sm:p-8 max-h-[60vh] overflow-y-auto space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-1 text-xs font-semibold text-slate-500">
                <span className="bg-orange-50 text-orange-700 px-2.5 py-0.5 rounded-full font-bold">{item.category}</span>
                <div className="flex items-center gap-1 text-amber-500 font-bold">
                  <Icon name="star" className="w-3.5 h-3.5 fill-current" />
                  <span>{item.rating} ({item.reviewCount} verified traveler reviews)</span>
                </div>
              </div>

              <h2 className="font-display font-extrabold text-2xl text-slate-900">{item.title}</h2>
              <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                <Icon name="mapPin" className="w-3.5 h-3.5 text-orange-600" />
                <span>{item.location}</span>
              </p>
            </div>

            <div>
              <h4 className="font-bold text-sm text-slate-900 mb-2">About This Experience</h4>
              <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
            </div>

            {item.highlights && (
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500 mb-2.5">Key Highlights</h4>
                <ul className="space-y-2">
                  {item.highlights.map((h, i) => (
                    <li key={i} className="text-xs text-slate-700 flex items-center gap-2">
                      <Icon name="check" className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h4 className="font-bold text-sm text-slate-900 mb-2.5">Included Amenities & Services</h4>
              <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                {item.amenities.map((amenity, idx) => (
                  <div key={idx} className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-100">
                    <Icon name="sparkles" className="w-3.5 h-3.5 text-orange-500" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

            {isHotel && (
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">
                      Select Room Category ({liveRooms.filter(r => r.availableRooms > 0).length} of {liveRooms.length} Available)
                    </h4>
                    {activeHolds > 0 && (
                      <span className="text-[11px] font-semibold text-amber-700">
                        🔥 {activeHolds} traveler(s) currently in checkout for this property
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={refreshInventory}
                    disabled={loadingInventory}
                    className="text-[11px] font-bold text-sky-600 hover:underline disabled:opacity-50"
                  >
                    {loadingInventory ? 'Checking live...' : 'Refresh Availability'}
                  </button>
                </div>

                {inventoryError && (
                  <div className="mb-3 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-semibold text-amber-800 flex items-center justify-between">
                    <span>{inventoryError}</span>
                    <button type="button" onClick={refreshInventory} className="underline font-bold ml-2">Retry</button>
                  </div>
                )}

                {loadingInventory ? (
                  <div className="space-y-2.5 animate-pulse">
                    {[1, 2, 3].map((idx) => (
                      <div key={idx} className="h-20 rounded-2xl bg-slate-100 border border-slate-200" />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {liveRooms.map((room) => {
                      const isSoldOut = (room.availableRooms ?? 0) <= 0;
                      const isSelected = selectedRoom?.id === room.id;
                      return (
                        <button
                          type="button"
                          key={room.id}
                          disabled={isSoldOut}
                          onClick={() => setSelectedRoomId(room.id)}
                          className={`w-full text-left p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                            isSoldOut
                              ? 'border-slate-200 bg-slate-100/80 opacity-60 cursor-not-allowed'
                              : isSelected
                                ? 'border-orange-500 bg-orange-50/70 ring-2 ring-orange-500/20'
                                : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-slate-900">{room.name}</span>
                              {isSoldOut ? (
                                <span className="text-[10px] font-bold bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full">
                                  Sold Out
                                </span>
                              ) : (
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  room.availableRooms === 1
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-emerald-100 text-emerald-700'
                                }`}>
                                  {room.availableRooms === 1 ? 'Only 1 left!' : `${room.availableRooms} left`}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {room.bedType} • {room.sizeSqFt} sq ft • Up to {room.maxGuests} guests
                            </p>
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {room.amenities.map((a, idx) => (
                                <span key={idx} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-medium">
                                  {a}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div className="text-left sm:text-right shrink-0">
                            <span className="font-display font-extrabold text-lg text-slate-900">
                              {formatPrice(room.price)}
                            </span>
                            <span className="text-[11px] text-slate-500 block">/night</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2.5">
              <Icon name="shield" className="w-5 h-5 text-emerald-600 shrink-0" />
              <span><strong>Flexible Guarantee:</strong> {item.cancellationPolicy}</span>
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
            <div>
              <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider block">
                {selectedRoom ? selectedRoom.name : 'Price'}
              </span>
              <span className="font-display font-extrabold text-2xl text-slate-900">
                {formatPrice(activePrice)}
              </span>
              <span className="text-xs text-slate-500 font-semibold"> /{item.priceUnit}</span>
            </div>

            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-100"
              >
                Close
              </button>
              <button
                disabled={allRoomsSoldOut || selectedSoldOut || loadingInventory}
                onClick={() => onBookNow(selectedRoom, liveRooms)}
                className="px-6 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:bg-slate-300 disabled:text-slate-500 text-white text-sm font-bold shadow-lg shadow-orange-500/25"
              >
                {allRoomsSoldOut ? 'Sold Out' : selectedSoldOut ? 'Select Another Room' : 'Proceed to Booking'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
