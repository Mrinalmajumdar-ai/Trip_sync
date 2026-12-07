import React, { useState, useEffect } from 'react';
import { Icon } from './Icons';
import { getAdminOverview, createAdminHotel, addAdminRoom, adminCancelBooking } from '../services/api';

export const AdminDashboard = ({ authToken, onBack, onCatalogUpdated }) => {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('bookings'); // 'bookings' | 'add-hotel' | 'add-room'
  const [feedback, setFeedback] = useState('');

  // Add Hotel Form
  const [hotelForm, setHotelForm] = useState({
    title: '',
    category: 'Heritage Boutique',
    location: '',
    tagline: '',
    price: '9500',
    image: '',
    roomName: 'Deluxe Courtyard Suite',
    bedType: '1 King Bed',
    maxGuests: '2',
    availableRooms: '4'
  });
  const [savingHotel, setSavingHotel] = useState(false);

  // Add Room Form
  const [roomForm, setRoomForm] = useState({
    itemId: 'stay-1',
    name: '',
    bedType: '1 King Bed',
    sizeSqFt: '520',
    maxGuests: '3',
    price: '16500',
    availableRooms: '3'
  });
  const [savingRoom, setSavingRoom] = useState(false);
  const [confirmCancelRef, setConfirmCancelRef] = useState('');
  const [cancellingRef, setCancellingRef] = useState('');

  const handleAdminCancel = async (refCode) => {
    setCancellingRef(refCode);
    setFeedback('');
    setError('');
    try {
      const res = await adminCancelBooking(refCode, {
        token: authToken || '',
        reason: 'Cancelled via Admin Dashboard'
      });
      setFeedback(res.message || `Cancelled ${refCode}.`);
      setConfirmCancelRef('');
      await loadOverview();
      if (onCatalogUpdated) onCatalogUpdated();
    } catch (err) {
      setError(err.message || 'Failed to cancel booking.');
    } finally {
      setCancellingRef('');
    }
  };

  const loadOverview = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAdminOverview(authToken || '');
      setOverview(data);
      if (data?.hotels?.length && !data.hotels.some(h => h.id === roomForm.itemId)) {
        setRoomForm(f => ({ ...f, itemId: data.hotels[0].id }));
      }
    } catch (err) {
      setError(err.message || 'Unable to load admin overview. Make sure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const handleAddHotel = async (e) => {
    e.preventDefault();
    setSavingHotel(true);
    setFeedback('');
    setError('');
    try {
      const res = await createAdminHotel(hotelForm, authToken || '');
      setFeedback(res.message || 'Hotel added successfully!');
      setHotelForm({
        title: '',
        category: 'Heritage Boutique',
        location: '',
        tagline: '',
        price: '9500',
        image: '',
        roomName: 'Deluxe Courtyard Suite',
        bedType: '1 King Bed',
        maxGuests: '2',
        availableRooms: '4'
      });
      await loadOverview();
      if (onCatalogUpdated) onCatalogUpdated();
    } catch (err) {
      setError(err.message || 'Failed to add hotel.');
    } finally {
      setSavingHotel(false);
    }
  };

  const handleAddRoom = async (e) => {
    e.preventDefault();
    setSavingRoom(true);
    setFeedback('');
    setError('');
    try {
      const res = await addAdminRoom(roomForm.itemId, roomForm, authToken || '');
      setFeedback(res.message || 'Room category added!');
      setRoomForm(f => ({ ...f, name: '' }));
      await loadOverview();
      if (onCatalogUpdated) onCatalogUpdated();
    } catch (err) {
      setError(err.message || 'Failed to add room.');
    } finally {
      setSavingRoom(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <div className="bg-white border-b border-slate-200 px-4 sm:px-8 py-4 flex items-center justify-between sticky top-0 z-30">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-orange-600 transition-colors"
        >
          <Icon name="arrowLeft" className="w-4 h-4" />
          <span>Back to TripSync India</span>
        </button>
        <div className="flex items-center gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wider bg-orange-100 text-orange-700 px-2.5 py-1 rounded-lg">
            Admin Console
          </span>
          <button
            type="button"
            onClick={loadOverview}
            className="text-xs font-bold px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900">Inventory, Bookings & Hotel Manager</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage MongoDB Atlas hotels, add room inventory, and inspect live checkout holds & payment statuses.
          </p>
        </div>

        {/* Stats */}
        {overview?.stats && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase">Total Hotels</span>
              <p className="font-display text-3xl font-extrabold text-slate-900 mt-1">{overview.stats.hotelsCount}</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase">Live Room SKUs</span>
              <p className="font-display text-3xl font-extrabold text-slate-900 mt-1">{overview.stats.roomsCount}</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase">Total Bookings</span>
              <p className="font-display text-3xl font-extrabold text-emerald-600 mt-1">{overview.stats.bookingsCount}</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase">Cancelled / Refunded</span>
              <p className="font-display text-2xl font-extrabold text-sky-600 mt-1">
                {overview.stats.cancelledCount || 0} <span className="text-xs font-semibold text-slate-500">(₹{(overview.stats.refundedTotalInr || 0).toLocaleString('en-IN')})</span>
              </p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase">Active 10-Min Holds</span>
              <p className="font-display text-3xl font-extrabold text-orange-500 mt-1">{overview.stats.activeHolds}</p>
            </div>
          </div>
        )}

        {feedback && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
            ✅ {feedback}
          </div>
        )}

        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700">
            {error}
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'bookings', label: 'Recent Bookings Table' },
            { id: 'add-hotel', label: '+ Add New Hotel' },
            { id: 'add-room', label: '+ Add Room to Hotel' }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === tab.id
                  ? 'bg-slate-900 text-white shadow'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'bookings' && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-display text-lg font-extrabold text-slate-900">Recent Bookings & Payment Ledger</h2>
              <span className="text-xs text-slate-400">Latest 30 records</span>
            </div>
            {loading ? (
              <p className="p-8 text-center text-sm text-slate-500">Loading Atlas records...</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Ref Code</th>
                      <th className="px-4 py-3">Guest</th>
                      <th className="px-4 py-3">Property & Room</th>
                      <th className="px-4 py-3">Dates</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Payment / Refund</th>
                      <th className="px-4 py-3 text-right">Amount</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(overview?.recentBookings || []).map(b => {
                      const canCancel = b.status === 'CONFIRMED' || b.status === 'PENDING';
                      return (
                        <tr key={b._id || b.refCode} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3 font-mono font-bold text-orange-600">{b.refCode}</td>
                          <td className="px-4 py-3">
                            <div className="font-bold text-slate-800">{b.guestName}</div>
                            <div className="text-[11px] text-slate-400">{b.guestEmail}</div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-semibold text-slate-800">{b.itemTitle}</div>
                            {b.roomName && <div className="text-[11px] text-slate-500">{b.roomName}</div>}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {b.checkInDate ? `${String(b.checkInDate).slice(0, 10)} → ${String(b.checkOutDate).slice(0, 10)}` : `${b.nights} night(s)`}
                          </td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              b.status === 'CONFIRMED'
                                ? 'bg-emerald-100 text-emerald-700'
                                : b.status === 'PENDING'
                                  ? 'bg-amber-100 text-amber-800'
                                  : b.status === 'CANCELLED'
                                    ? 'bg-slate-200 text-slate-700'
                                    : 'bg-rose-100 text-rose-700'
                            }`}>
                              {b.status}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className={`font-semibold ${b.paymentStatus === 'REFUNDED' ? 'text-sky-700' : 'text-slate-600'}`}>
                              {b.paymentStatus || 'PAID'}
                            </div>
                            {b.refundAmount > 0 && (
                              <div className="text-[10px] text-sky-700 font-semibold">₹{b.refundAmount.toLocaleString('en-IN')} ({b.refundPercent}%)</div>
                            )}
                            {b.refundId && (
                              <div className="text-[10px] font-mono text-slate-400">{b.refundId}</div>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right font-bold text-slate-900">
                            {b.currencySymbol || '₹'}{(b.grandTotal || 0).toLocaleString('en-IN')}
                          </td>
                          <td className="px-4 py-3 text-right">
                            {canCancel ? (
                              confirmCancelRef === b.refCode ? (
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    disabled={cancellingRef === b.refCode}
                                    onClick={() => handleAdminCancel(b.refCode)}
                                    className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold"
                                  >
                                    {cancellingRef === b.refCode ? '...' : 'Confirm'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmCancelRef('')}
                                    className="px-2 py-1 rounded-lg bg-slate-100 text-slate-600 text-[10px] font-bold"
                                  >
                                    No
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmCancelRef(b.refCode)}
                                  className="px-2.5 py-1 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-bold whitespace-nowrap"
                                >
                                  Cancel & Refund
                                </button>
                              )
                            ) : (
                              <span className="text-[10px] text-slate-400">{b.status === 'CANCELLED' ? 'Cancelled' : '—'}</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    {(!overview?.recentBookings || overview.recentBookings.length === 0) && (
                      <tr>
                        <td colSpan="8" className="px-4 py-10 text-center text-slate-400">No bookings recorded yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'add-hotel' && (
          <form onSubmit={handleAddHotel} className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4 max-w-2xl">
            <h2 className="font-display text-lg font-extrabold text-slate-900">Add New Indian Hotel to Atlas</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Hotel Title *</label>
                <input required value={hotelForm.title} onChange={e => setHotelForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Taj Falaknuma Palace" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                <input value={hotelForm.category} onChange={e => setHotelForm(f => ({ ...f, category: e.target.value }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Location *</label>
                <input required value={hotelForm.location} onChange={e => setHotelForm(f => ({ ...f, location: e.target.value }))} placeholder="Hyderabad, Telangana, India" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Base Nightly Price (INR ₹) *</label>
                <input required type="number" min="500" value={hotelForm.price} onChange={e => setHotelForm(f => ({ ...f, price: e.target.value }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Tagline *</label>
              <input required value={hotelForm.tagline} onChange={e => setHotelForm(f => ({ ...f, tagline: e.target.value }))} placeholder="Nizam-era scorpion-shaped hill palace overlooking Hyderabad." className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Cover Image URL (Optional)</label>
              <input value={hotelForm.image} onChange={e => setHotelForm(f => ({ ...f, image: e.target.value }))} placeholder="https://images.unsplash.com/..." className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
              <div className="col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Initial Room Name</label>
                <input value={hotelForm.roomName} onChange={e => setHotelForm(f => ({ ...f, roomName: e.target.value }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Max Guests</label>
                <input type="number" min="1" value={hotelForm.maxGuests} onChange={e => setHotelForm(f => ({ ...f, maxGuests: e.target.value }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Rooms Count</label>
                <input type="number" min="1" value={hotelForm.availableRooms} onChange={e => setHotelForm(f => ({ ...f, availableRooms: e.target.value }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" />
              </div>
            </div>
            <button type="submit" disabled={savingHotel} className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm px-6 py-3 rounded-xl shadow">
              {savingHotel ? 'Saving to MongoDB...' : 'Create Hotel & Seed Inventory'}
            </button>
          </form>
        )}

        {activeTab === 'add-room' && (
          <form onSubmit={handleAddRoom} className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4 max-w-2xl">
            <h2 className="font-display text-lg font-extrabold text-slate-900">Add Room Category to Existing Hotel</h2>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Select Hotel *</label>
              <select value={roomForm.itemId} onChange={e => setRoomForm(f => ({ ...f, itemId: e.target.value }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-semibold">
                {(overview?.hotels || []).map(h => (
                  <option key={h.id} value={h.id}>{h.title} ({h.location})</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Room Name *</label>
                <input required value={roomForm.name} onChange={e => setRoomForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Presidential Peacock Suite" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Bed Type</label>
                <input value={roomForm.bedType} onChange={e => setRoomForm(f => ({ ...f, bedType: e.target.value }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nightly Price (INR ₹) *</label>
                <input required type="number" min="500" value={roomForm.price} onChange={e => setRoomForm(f => ({ ...f, price: e.target.value }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Available Rooms *</label>
                <input required type="number" min="1" value={roomForm.availableRooms} onChange={e => setRoomForm(f => ({ ...f, availableRooms: e.target.value }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" />
              </div>
            </div>
            <button type="submit" disabled={savingRoom} className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm px-6 py-3 rounded-xl shadow">
              {savingRoom ? 'Saving Room...' : 'Add Room to Inventory'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
