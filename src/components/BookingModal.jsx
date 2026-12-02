import React, { useState, useEffect, useRef } from 'react';
import { Icon } from './Icons';
import { CURRENCIES } from '../data/travelData';
import {
  acquireRoomHold,
  releaseRoomHold,
  getRoomInventory,
  createPaymentOrder,
  verifyPayment,
  simulateTestPayment
} from '../services/api';

function formatCountdown(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function calcNightsBetween(checkInStr, checkOutStr, fallback = 3) {
  if (!checkInStr || !checkOutStr) return fallback;
  const start = new Date(`${checkInStr}T00:00:00Z`);
  const end = new Date(`${checkOutStr}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return fallback;
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return diff >= 1 ? diff : 1;
}

export const BookingModal = ({
  item,
  currency,
  formatPrice,
  currentUser,
  initialCheckIn = '2026-12-10',
  initialCheckOut = '2026-12-14',
  initialGuests = 2,
  onInventoryChange,
  onClose,
  onSuccess
}) => {
  const [liveRooms, setLiveRooms] = useState(item.rooms || []);
  const [checkInDate, setCheckInDate] = useState(initialCheckIn || '2026-12-10');
  const [checkOutDate, setCheckOutDate] = useState(initialCheckOut || '2026-12-14');
  const [nights, setNights] = useState(() => calcNightsBetween(initialCheckIn, initialCheckOut, 3));
  const [guestCount, setGuestCount] = useState(initialGuests || 2);
  const [selectedRoomId, setSelectedRoomId] = useState(() => {
    if (item.selectedRoom?.id) return item.selectedRoom.id;
    const firstAvail = (item.rooms || []).find(r => (r.availableRooms ?? 1) > 0);
    return (firstAvail || item.rooms?.[0])?.id || '';
  });
  const [guestName, setGuestName] = useState(currentUser?.name || '');
  const [guestEmail, setGuestEmail] = useState(currentUser?.email || '');
  const [specialNotes, setSpecialNotes] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [conflictCode, setConflictCode] = useState('');

  // Razorpay payment step state (PENDING -> CONFIRMED)
  const [pendingPayment, setPendingPayment] = useState(null); // { booking, order }
  const [verifyingPayment, setVerifyingPayment] = useState(false);

  // 10-minute checkout hold state
  const [holdState, setHoldState] = useState({
    loading: item.type === 'hotel',
    holdToken: '',
    expiresAt: null,
    remainingSeconds: 600,
    expired: false,
    isLive: true,
    error: ''
  });
  const activeHoldTokenRef = useRef('');
  const confirmedRef = useRef(false);

  const isHotel = item.type === 'hotel' && liveRooms.length > 0;
  const selectedRoom = liveRooms.find(r => r.id === selectedRoomId) || item.selectedRoom || null;
  const activeUnitPrice = selectedRoom ? selectedRoom.price : item.price;

  useEffect(() => {
    if (isHotel) {
      setNights(calcNightsBetween(checkInDate, checkOutDate, 3));
    }
  }, [isHotel, checkInDate, checkOutDate]);

  const lockRoomForCheckout = async (roomIdToLock, inDate = checkInDate, outDate = checkOutDate) => {
    if (!isHotel || !roomIdToLock) return;

    if (activeHoldTokenRef.current) {
      const prev = activeHoldTokenRef.current;
      activeHoldTokenRef.current = '';
      await releaseRoomHold(prev);
    }

    setBookingError('');
    setConflictCode('');
    setHoldState(s => ({ ...s, loading: true, expired: false, error: '' }));

    try {
      const hold = await acquireRoomHold({
        itemId: item.id,
        roomId: roomIdToLock,
        checkInDate: inDate,
        checkOutDate: outDate
      });
      activeHoldTokenRef.current = hold.holdToken || '';
      const secs = hold.holdDurationSeconds || 600;
      setHoldState({
        loading: false,
        holdToken: hold.holdToken || '',
        expiresAt: hold.expiresAt,
        remainingSeconds: secs,
        expired: false,
        isLive: hold.isLive !== false,
        error: ''
      });
      if (typeof hold.remainingAvailable === 'number' && onInventoryChange) {
        onInventoryChange(item.id, roomIdToLock, hold.remainingAvailable);
      }
    } catch (err) {
      setHoldState({
        loading: false,
        holdToken: '',
        expiresAt: null,
        remainingSeconds: 0,
        expired: false,
        isLive: true,
        error: err.message || 'Unable to lock room availability.'
      });
      setConflictCode(err.code || 'HOLD_ERROR');
      if (err.code === 'ROOM_SOLD_OUT') {
        try {
          const inv = await getRoomInventory(item.id, { checkIn: inDate, checkOut: outDate });
          if (inv?.rooms?.length) setLiveRooms(inv.rooms);
        } catch {}
      }
    }
  };

  useEffect(() => {
    if (isHotel && selectedRoomId) {
      lockRoomForCheckout(selectedRoomId, checkInDate, checkOutDate);
    }
    return () => {
      if (!confirmedRef.current && activeHoldTokenRef.current) {
        releaseRoomHold(activeHoldTokenRef.current);
        activeHoldTokenRef.current = '';
      }
    };
  }, [item.id]);

  useEffect(() => {
    if (!isHotel || holdState.loading || !holdState.expiresAt || holdState.expired || pendingPayment) return;

    const tick = () => {
      const remaining = Math.max(0, Math.floor((new Date(holdState.expiresAt).getTime() - Date.now()) / 1000));
      setHoldState(prev => {
        if (remaining === 0 && !prev.expired) {
          activeHoldTokenRef.current = '';
          return { ...prev, remainingSeconds: 0, expired: true };
        }
        return { ...prev, remainingSeconds: remaining };
      });
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [isHotel, holdState.loading, holdState.expiresAt, holdState.expired, pendingPayment]);

  const handleRoomChange = (nextRoomId) => {
    setSelectedRoomId(nextRoomId);
    lockRoomForCheckout(nextRoomId, checkInDate, checkOutDate);
  };

  const handleDatesChange = (nextIn, nextOut) => {
    setCheckInDate(nextIn);
    setCheckOutDate(nextOut);
    if (isHotel && nextIn && nextOut && new Date(nextOut) > new Date(nextIn)) {
      lockRoomForCheckout(selectedRoomId, nextIn, nextOut);
    }
  };

  const handleSafeClose = () => {
    if (!confirmedRef.current && activeHoldTokenRef.current) {
      releaseRoomHold(activeHoldTokenRef.current);
      activeHoldTokenRef.current = '';
    }
    onClose();
  };

  const handleApplyPromo = () => {
    if (promoCode.trim().toUpperCase() === 'EXPLORE20' || promoCode.trim().toUpperCase() === 'INDIA20') {
      setDiscountPercent(20);
      setPromoApplied(true);
      setPromoError('');
    } else {
      setPromoError('Invalid coupon. Try "EXPLORE20" for 20% off!');
    }
  };

  const baseSubtotal = item.type === 'tour'
    ? activeUnitPrice * guestCount
    : activeUnitPrice * nights;

  const discountAmount = Math.round(baseSubtotal * (discountPercent / 100));
  const taxesAndFees = Math.round(baseSubtotal * 0.12);
  const grandTotal = baseSubtotal - discountAmount + taxesAndFees;

  const availableAlternativeRoom = isHotel
    ? liveRooms.find(r => r.id !== selectedRoomId && (r.availableRooms ?? 0) > 0)
    : null;

  const finishSuccess = (savedBooking) => {
    confirmedRef.current = true;
    activeHoldTokenRef.current = '';
    if (typeof savedBooking.remainingAvailable === 'number' && selectedRoom?.id && onInventoryChange) {
      onInventoryChange(item.id, selectedRoom.id, savedBooking.remainingAvailable);
    }
    onSuccess({
      ...savedBooking,
      item,
      roomName: savedBooking.roomName || selectedRoom?.name || '',
      baseSubtotal: savedBooking.baseSubtotal ?? baseSubtotal,
      discountAmount: savedBooking.discountAmount ?? discountAmount,
      taxesAndFees: savedBooking.taxesAndFees ?? taxesAndFees,
      grandTotal: savedBooking.grandTotal ?? grandTotal,
      currencySymbol: CURRENCIES[currency]?.symbol || savedBooking.currencySymbol || '₹',
      bookingDate: new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })
    });
  };

  const handleStartPayment = async (e) => {
    e.preventDefault();
    setBookingError('');
    setConflictCode('');

    if (!guestName.trim() || !guestEmail.trim()) {
      setBookingError('Please enter your full name and email address.');
      return;
    }
    if (isHotel && holdState.expired) {
      setConflictCode('HOLD_EXPIRED');
      setBookingError('Your 10-minute room hold has expired. Please click "Re-Lock Room" below to verify live availability.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await createPaymentOrder({
        itemId: item.id,
        roomId: selectedRoom?.id || '',
        holdToken: activeHoldTokenRef.current || holdState.holdToken || '',
        checkInDate: isHotel ? checkInDate : null,
        checkOutDate: isHotel ? checkOutDate : null,
        nights,
        guestCount,
        guestName,
        guestEmail,
        specialNotes,
        promoCode: promoApplied ? promoCode : ''
      });

      if (!res.isLive || !res.order) {
        finishSuccess(res.booking);
        return;
      }

      // Hold converted into PENDING booking in Atlas
      activeHoldTokenRef.current = '';

      if (!res.order.simulated && typeof window !== 'undefined' && window.Razorpay) {
        const rzp = new window.Razorpay({
          key: res.order.keyId,
          amount: res.order.amount,
          currency: res.order.currency,
          name: 'TripSync India',
          description: `${item.title}${selectedRoom ? ` — ${selectedRoom.name}` : ''}`,
          order_id: res.order.orderId,
          prefill: { name: guestName, email: guestEmail },
          handler: async (rzpResponse) => {
            setVerifyingPayment(true);
            try {
              const confirmed = await verifyPayment(rzpResponse);
              finishSuccess(confirmed);
            } catch (err) {
              setBookingError(err.message || 'Payment verification failed.');
            } finally {
              setVerifyingPayment(false);
            }
          }
        });
        rzp.open();
      } else {
        setPendingPayment({ booking: res.booking, order: res.order });
      }
    } catch (err) {
      setConflictCode(err.code || '');
      setBookingError(err.message || 'Unable to start checkout. Please try again.');
      if (err.code === 'HOLD_EXPIRED') {
        activeHoldTokenRef.current = '';
        setHoldState(s => ({ ...s, expired: true, remainingSeconds: 0 }));
      }
      if (err.code === 'ROOM_SOLD_OUT' || err.code === 'HOLD_EXPIRED' || err.code === 'HOLD_INVALID') {
        try {
          const inv = await getRoomInventory(item.id, { checkIn: checkInDate, checkOut: checkOutDate });
          if (inv?.rooms?.length) setLiveRooms(inv.rooms);
        } catch {}
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSimulatedPayment = async (outcome) => {
    if (!pendingPayment?.order?.orderId) return;
    setVerifyingPayment(true);
    setBookingError('');
    try {
      const confirmed = await simulateTestPayment(pendingPayment.order.orderId, outcome);
      finishSuccess(confirmed);
    } catch (err) {
      setBookingError(err.message || 'Test payment declined.');
      if (err.code === 'PAYMENT_FAILED') {
        setPendingPayment(null);
        if (isHotel) lockRoomForCheckout(selectedRoomId, checkInDate, checkOutDate);
      }
    } finally {
      setVerifyingPayment(false);
    }
  };

  const confirmDisabled = isSubmitting || (isHotel && (holdState.loading || holdState.expired || !!holdState.error));

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
      <div
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity"
        onClick={handleSafeClose}
        aria-hidden="true"
      />

      <div
        className="flex min-h-full items-center justify-center p-4 text-center sm:p-6"
        onClick={handleSafeClose}
      >
        <div
          className="relative w-full max-w-xl transform overflow-hidden rounded-3xl bg-white text-left shadow-2xl transition-all border border-slate-100 my-8"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
            <div>
              <span className="text-xs text-orange-400 font-bold uppercase tracking-wider block">
                {pendingPayment ? 'Step 2: Razorpay Test Payment' : 'Reserve Indian Experience'}
              </span>
              <h3 className="font-display font-extrabold text-xl text-white mt-0.5">{item.title}</h3>
              <span className="text-xs text-slate-400">{item.location}</span>
            </div>
            <button onClick={handleSafeClose} className="p-2 text-slate-400 hover:text-white" title="Close modal">
              <Icon name="x" className="w-5 h-5" />
            </button>
          </div>

          {pendingPayment ? (
            <div className="p-6 space-y-5">
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-900">Booking Status</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-900 font-extrabold">
                    {pendingPayment.booking.status}
                  </span>
                </div>
                <div className="flex items-center justify-between text-amber-800">
                  <span>Order ID</span>
                  <span className="font-mono font-bold">{pendingPayment.order.orderId}</span>
                </div>
                <div className="flex items-center justify-between text-amber-800">
                  <span>Booking Reference</span>
                  <span className="font-mono font-bold">{pendingPayment.booking.refCode}</span>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-[11px] uppercase font-bold text-slate-400 block">Amount Payable</span>
                  <span className="font-display text-2xl font-extrabold text-slate-900">{formatPrice(grandTotal)}</span>
                </div>
                <span className="text-xs font-bold text-sky-700 bg-sky-50 px-3 py-1 rounded-xl border border-sky-200">
                  Razorpay Test Mode (HMAC-SHA256)
                </span>
              </div>

              {bookingError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                  {bookingError}
                </div>
              )}

              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={verifyingPayment}
                  onClick={() => handleSimulatedPayment('success')}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-extrabold text-sm py-3.5 rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-all"
                >
                  <Icon name="check" className="w-4 h-4" />
                  <span>{verifyingPayment ? 'Verifying Signature...' : 'Complete Test Payment (PENDING → CONFIRMED)'}</span>
                </button>
                <button
                  type="button"
                  disabled={verifyingPayment}
                  onClick={() => handleSimulatedPayment('fail')}
                  className="w-full bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-700 font-bold text-xs py-2.5 rounded-xl border border-slate-200 transition-colors"
                >
                  Simulate Payment Failure (Releases Room)
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleStartPayment} className="p-6 space-y-4">
              {/* 10-Minute Room Hold Status Banner */}
              {isHotel && (
                <div>
                  {holdState.loading ? (
                    <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200 text-xs font-semibold text-sky-800 flex items-center gap-2">
                      <span className="inline-block w-3.5 h-3.5 border-2 border-sky-600 border-t-transparent rounded-full animate-spin" />
                      <span>Locking {selectedRoom?.name} for 10 minutes (ACID inventory check)...</span>
                    </div>
                  ) : holdState.error ? (
                    <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 space-y-2">
                      <div className="font-bold flex items-center gap-1.5">
                        <Icon name="shield" className="w-4 h-4 text-rose-600 shrink-0" />
                        <span>Room Sold Out or Locked Mid-Checkout</span>
                      </div>
                      <p>{holdState.error}</p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {availableAlternativeRoom && (
                          <button
                            type="button"
                            onClick={() => handleRoomChange(availableAlternativeRoom.id)}
                            className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px]"
                          >
                            Switch to {availableAlternativeRoom.name} ({availableAlternativeRoom.availableRooms} left)
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => lockRoomForCheckout(selectedRoomId, checkInDate, checkOutDate)}
                          className="px-3 py-1.5 rounded-xl bg-white border border-rose-300 text-rose-700 font-bold text-[11px] hover:bg-rose-100"
                        >
                          Retry Availability
                        </button>
                      </div>
                    </div>
                  ) : holdState.expired ? (
                    <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-xs text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <p className="font-bold">⏱️ 10-Minute Room Lock Expired</p>
                        <p className="text-[11px] text-amber-800">The room hold was released so other travelers can book.</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => lockRoomForCheckout(selectedRoomId, checkInDate, checkOutDate)}
                        className="shrink-0 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs"
                      >
                        Re-Lock Room
                      </button>
                    </div>
                  ) : (
                    <div className={`p-3 rounded-2xl border text-xs flex items-center justify-between gap-2 ${
                      holdState.remainingSeconds <= 120
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    }`}>
                      <div className="flex items-center gap-2">
                        <Icon name="lock" className="w-4 h-4 shrink-0" />
                        <span>
                          <strong>Room Held for You:</strong> Protected against double-booking
                          {!holdState.isLive && ' (Offline Preview)'}
                        </span>
                      </div>
                      <span className="font-mono font-extrabold text-sm px-2.5 py-0.5 rounded-lg bg-white border border-current/20">
                        {formatCountdown(holdState.remainingSeconds)}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {bookingError && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 space-y-2">
                  <p>{bookingError}</p>
                  {conflictCode === 'HOLD_EXPIRED' && (
                    <button
                      type="button"
                      onClick={() => lockRoomForCheckout(selectedRoomId, checkInDate, checkOutDate)}
                      className="px-3 py-1.5 rounded-xl bg-rose-600 text-white font-bold text-[11px]"
                    >
                      Re-Lock Room Availability
                    </button>
                  )}
                </div>
              )}

              {isHotel && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Check-In</label>
                      <input
                        type="date"
                        value={checkInDate}
                        onChange={(e) => handleDatesChange(e.target.value, checkOutDate)}
                        className="w-full bg-transparent text-xs font-bold text-slate-800 focus:outline-none"
                      />
                    </div>
                    <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Check-Out</label>
                      <input
                        type="date"
                        value={checkOutDate}
                        min={checkInDate}
                        onChange={(e) => handleDatesChange(checkInDate, e.target.value)}
                        className="w-full bg-transparent text-xs font-bold text-slate-800 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Selected Room Category
                    </label>
                    <select
                      value={selectedRoomId}
                      onChange={(e) => handleRoomChange(e.target.value)}
                      disabled={holdState.loading || isSubmitting}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    >
                      {liveRooms.map((rm) => (
                        <option key={rm.id} value={rm.id}>
                          {rm.name} — {formatPrice(rm.price)}/night ({(rm.availableRooms ?? 0) > 0 ? `${rm.availableRooms} left` : 'Sold Out'})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    {item.type === 'tour' ? 'Expedition Days' : item.type === 'car' ? 'Rental Days' : 'Nights of Stay'}
                  </label>
                  <div className="flex items-center justify-between mt-1.5">
                    <button
                      type="button"
                      disabled={isHotel}
                      onClick={() => setNights(Math.max(1, nights - 1))}
                      className="w-8 h-8 rounded-lg bg-white border border-slate-200 font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                    >
                      -
                    </button>
                    <span className="font-bold text-base text-slate-800">{nights}</span>
                    <button
                      type="button"
                      disabled={isHotel}
                      onClick={() => setNights(nights + 1)}
                      className="w-8 h-8 rounded-lg bg-white border border-slate-200 font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Total Travelers
                  </label>
                  <div className="flex items-center justify-between mt-1.5">
                    <button
                      type="button"
                      onClick={() => setGuestCount(Math.max(1, guestCount - 1))}
                      className="w-8 h-8 rounded-lg bg-white border border-slate-200 font-bold text-slate-700 hover:bg-slate-100"
                    >
                      -
                    </button>
                    <span className="font-bold text-base text-slate-800">{guestCount}</span>
                    <button
                      type="button"
                      onClick={() => setGuestCount(guestCount + 1)}
                      className="w-8 h-8 rounded-lg bg-white border border-slate-200 font-bold text-slate-700 hover:bg-slate-100"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Lead Traveler Full Name *</label>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="e.g. Rahul Verma"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email for Confirmation Voucher *</label>
                  <input
                    type="email"
                    required
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="rahul.verma@example.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Meal Preference & Special Requests</label>
                  <input
                    type="text"
                    value={specialNotes}
                    onChange={(e) => setSpecialNotes(e.target.value)}
                    placeholder="Vegetarian / Jain food, airport cab, early check-in..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="bg-amber-50/70 p-3.5 rounded-2xl border border-amber-200/80">
                <label className="block text-xs font-bold text-amber-900 mb-1">Have a Travel Promo Coupon?</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Enter EXPLORE20"
                    disabled={promoApplied}
                    className="flex-1 bg-white border border-amber-300 rounded-xl px-3 py-1.5 text-xs text-slate-800 uppercase tracking-wider font-semibold focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    disabled={promoApplied}
                    className="bg-orange-500 hover:bg-orange-600 disabled:bg-emerald-600 text-white text-xs font-bold px-4 py-1.5 rounded-xl transition-colors"
                  >
                    {promoApplied ? 'Applied ✓' : 'Apply'}
                  </button>
                </div>
                {promoError && <p className="text-[11px] text-rose-600 font-semibold mt-1">{promoError}</p>}
                {promoApplied && <p className="text-[11px] text-emerald-700 font-bold mt-1">🎉 20% discount applied to your Indian booking!</p>}
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Base Fare ({item.type === 'tour' ? `${guestCount} travelers` : `${nights} nights`} × {formatPrice(activeUnitPrice)})</span>
                  <span className="font-semibold text-slate-800">{formatPrice(baseSubtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-bold">
                    <span>Promo Discount (20%)</span>
                    <span>-{formatPrice(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>GST & Tourism Cess (12%)</span>
                  <span>{formatPrice(taxesAndFees)}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline font-bold text-slate-900 text-sm">
                  <span>Grand Total</span>
                  <span className="text-xl text-orange-600 font-display font-extrabold">{formatPrice(grandTotal)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={confirmDisabled}
                className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-extrabold text-sm py-3.5 rounded-2xl shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
              >
                <Icon name="check" className="w-4 h-4" />
                <span>
                  {isSubmitting
                    ? 'Creating Payment Order...'
                    : holdState.loading
                      ? 'Securing Room Lock...'
                      : 'Proceed to Pay & Confirm'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
