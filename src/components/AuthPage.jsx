import React, { useState, useEffect, useRef } from 'react';
import { Icon } from './Icons';
import { loginUser, signupUser, loginWithGoogle, getMyBookings, getCancellationQuote, cancelBooking } from '../services/api';

function getGoogleClientId() {
  const fromEnv = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env.VITE_GOOGLE_CLIENT_ID : '';
  const fromWindow = typeof window !== 'undefined' ? window.TRIPSYNC_GOOGLE_CLIENT_ID : '';
  const clientId = (fromEnv || fromWindow || '').trim();
  if (!clientId || clientId === 'YOUR_GOOGLE_CLIENT_ID_HERE') return '';
  return clientId;
}

export const AuthPage = ({
  initialMode = 'login',
  sessionNotice = '',
  currentUser,
  authToken,
  onAuthSuccess,
  onLogout,
  onBack
}) => {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleStatus, setGoogleStatus] = useState('loading');
  const googleBtnRef = useRef(null);
  const onAuthSuccessRef = useRef(onAuthSuccess);
  onAuthSuccessRef.current = onAuthSuccess;
  const googleClientId = getGoogleClientId();
  const isFileProtocol = typeof window !== 'undefined' && window.location.protocol === 'file:';

  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [bookingsError, setBookingsError] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null); // { booking, quote }
  const [cancelReason, setCancelReason] = useState('');
  const [cancellingRef, setCancellingRef] = useState('');
  const [cancelFeedback, setCancelFeedback] = useState('');

  useEffect(() => {
    setMode(initialMode);
    setError('');
  }, [initialMode]);

  useEffect(() => {
    if (currentUser || !googleClientId) return;
    if (isFileProtocol) {
      setGoogleStatus('file_protocol');
      return;
    }

    let cancelled = false;
    setGoogleStatus('loading');
    const renderGoogleButton = () => {
      if (cancelled || !googleBtnRef.current || !window.google?.accounts?.id) return false;
      try {
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: async (response) => {
            if (!response?.credential) return;
            setError('');
            setGoogleLoading(true);
            try {
              const result = await loginWithGoogle(response.credential);
              onAuthSuccessRef.current(result.data, result.message);
            } catch (err) {
              setError(err.message || 'Google sign-in failed. Make sure the backend server is running.');
            } finally {
              setGoogleLoading(false);
            }
          }
        });
        googleBtnRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          text: mode === 'signup' ? 'signup_with' : 'continue_with',
          logo_alignment: 'left',
          width: 320
        });
        setGoogleStatus('ready');
      } catch {
        setGoogleStatus('error');
      }
      return true;
    };

    if (!renderGoogleButton()) {
      const timer = setInterval(() => {
        if (renderGoogleButton()) clearInterval(timer);
      }, 250);
      const stopTimer = setTimeout(() => {
        clearInterval(timer);
        if (!cancelled && !window.google?.accounts?.id) {
          setGoogleStatus('error');
        }
      }, 7000);
      return () => {
        cancelled = true;
        clearInterval(timer);
        clearTimeout(stopTimer);
      };
    }

    return () => {
      cancelled = true;
    };
  }, [currentUser, googleClientId, isFileProtocol, mode]);

  const loadUserBookings = async () => {
    if (!currentUser || !authToken) return;
    setLoadingBookings(true);
    setBookingsError('');
    try {
      const list = await getMyBookings(authToken);
      setBookings(list);
    } catch (err) {
      setBookings([]);
      setBookingsError(err.message || 'Unable to load your bookings right now.');
    } finally {
      setLoadingBookings(false);
    }
  };

  const handleOpenCancel = async (booking) => {
    setCancelFeedback('');
    setBookingsError('');
    setCancelReason('');
    setCancelTarget({ booking, quote: null, loadingQuote: true });
    try {
      const quote = await getCancellationQuote(booking.refCode);
      setCancelTarget({ booking, quote, loadingQuote: false });
    } catch {
      setCancelTarget({
        booking,
        quote: {
          refundPercent: booking.paymentStatus === 'PAID' ? 100 : 0,
          refundAmount: booking.paymentStatus === 'PAID' ? booking.grandTotal : 0,
          policyDescription: 'Standard cancellation policy applies.'
        },
        loadingQuote: false
      });
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget?.booking) return;
    const refCode = cancelTarget.booking.refCode;
    setCancellingRef(refCode);
    setBookingsError('');
    try {
      const res = await cancelBooking(refCode, {
        token: authToken,
        email: currentUser?.email,
        reason: cancelReason || 'Cancelled by traveler'
      });
      setCancelFeedback(res.message || `Booking ${refCode} cancelled.`);
      setCancelTarget(null);
      setCancelReason('');
      await loadUserBookings();
    } catch (err) {
      setBookingsError(err.message || 'Unable to cancel booking right now.');
    } finally {
      setCancellingRef('');
    }
  };

  useEffect(() => {
    if (currentUser && authToken) {
      loadUserBookings();
    }
  }, [currentUser, authToken]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'signup') {
      if (!name.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const result = mode === 'signup'
        ? await signupUser({ name, email, phone, password })
        : await loginUser({ email, password });

      onAuthSuccess(result.data, result.message);
    } catch (err) {
      setError(err.message || 'Authentication failed. Make sure the backend server is running.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (currentUser) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <div className="bg-white border-b border-slate-200 px-4 sm:px-8 py-4 flex items-center justify-between">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-orange-600 transition-colors"
          >
            <Icon name="arrowLeft" className="w-4 h-4" />
            <span>Back to TripSync India</span>
          </button>
          <button
            onClick={onLogout}
            className="inline-flex items-center gap-2 text-xs font-bold text-rose-600 hover:bg-rose-50 px-3.5 py-2 rounded-xl border border-rose-200 transition-colors"
          >
            <Icon name="logOut" className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>

        <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
          <div className="bg-slate-900 text-white rounded-3xl p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-xl">
            <div className="flex items-center gap-4">
              {currentUser.avatar ? (
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-orange-400"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-orange-500 to-emerald-500 flex items-center justify-center text-2xl font-display font-extrabold">
                  {currentUser.name?.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-orange-400">TripSync Member</span>
                <h1 className="font-display text-2xl font-extrabold">{currentUser.name}</h1>
                <p className="text-sm text-slate-300">{currentUser.email}{currentUser.phone ? ` • ${currentUser.phone}` : ''}</p>
              </div>
            </div>
            <button
              onClick={onBack}
              className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold px-5 py-3 rounded-xl transition-colors"
            >
              Book Another Trip
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
            <h2 className="font-display text-xl font-extrabold text-slate-900 mb-1">My Bookings & Refunds</h2>
            <p className="text-xs text-slate-500 mb-6">Bookings made with {currentUser.email} are synced from MongoDB Atlas. Cancel anytime for policy refunds & instant room restoration.</p>

            {cancelFeedback && (
              <div className="mb-5 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center justify-between gap-2">
                <span>✅ {cancelFeedback}</span>
                <button type="button" onClick={() => setCancelFeedback('')} className="text-emerald-700 hover:underline">Dismiss</button>
              </div>
            )}

            {cancelTarget && (
              <div className="mb-6 p-5 rounded-2xl bg-amber-50 border border-amber-200 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-sm font-extrabold text-slate-900">
                      Confirm Cancellation — <span className="font-mono text-orange-600">{cancelTarget.booking.refCode}</span>
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">{cancelTarget.booking.itemTitle}{cancelTarget.booking.roomName ? ` (${cancelTarget.booking.roomName})` : ''}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCancelTarget(null)}
                    className="text-xs font-bold text-slate-500 hover:text-slate-800"
                  >
                    Close
                  </button>
                </div>

                {cancelTarget.loadingQuote ? (
                  <p className="text-xs text-slate-500">Calculating policy refund...</p>
                ) : (
                  <div className="bg-white rounded-xl p-3.5 border border-amber-200 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600">Eligible Refund ({cancelTarget.quote?.refundPercent ?? 0}%):</span>
                      <span className="font-display font-extrabold text-emerald-700 text-sm">
                        {cancelTarget.booking.currencySymbol || '₹'}{(cancelTarget.quote?.refundAmount ?? 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">{cancelTarget.quote?.policyDescription}</p>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    placeholder="Reason for cancellation (optional)"
                    className="flex-1 bg-white border border-amber-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <button
                    type="button"
                    disabled={!!cancellingRef}
                    onClick={handleConfirmCancel}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:bg-slate-400 text-white text-xs font-bold transition-colors"
                  >
                    {cancellingRef ? 'Processing Refund...' : 'Confirm Cancel & Refund'}
                  </button>
                </div>
              </div>
            )}

            {loadingBookings ? (
              <p className="text-sm text-slate-500 py-8 text-center">Loading your trips...</p>
            ) : bookingsError ? (
              <div className="text-center py-10 bg-rose-50 rounded-2xl border border-rose-200 px-4">
                <p className="text-sm font-bold text-rose-700">{bookingsError}</p>
                <button
                  type="button"
                  onClick={loadUserBookings}
                  className="mt-3 px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700"
                >
                  Retry Loading Bookings
                </button>
              </div>
            ) : bookings.length > 0 ? (
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Ref Code</th>
                      <th className="px-4 py-3">Experience & Room</th>
                      <th className="px-4 py-3">Dates / Stay</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Payment / Refund</th>
                      <th className="px-4 py-3 text-right">Total</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {bookings.map((b) => {
                      const canCancel = b.status === 'CONFIRMED' || b.status === 'PENDING';
                      return (
                        <tr key={b._id || b.refCode} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3.5 font-mono font-extrabold text-orange-600">{b.refCode}</td>
                          <td className="px-4 py-3.5">
                            <div className="font-bold text-slate-900">{b.itemTitle}</div>
                            {b.roomName && <div className="text-[11px] font-semibold text-orange-600">{b.roomName}</div>}
                            <div className="text-[11px] text-slate-400">{b.location}</div>
                          </td>
                          <td className="px-4 py-3.5 text-slate-600">
                            {b.checkInDate ? (
                              <>
                                <div>{String(b.checkInDate).slice(0, 10)} → {String(b.checkOutDate).slice(0, 10)}</div>
                                <div className="text-[11px] text-slate-400">{b.nights} night(s) • {b.guestCount} guest(s)</div>
                              </>
                            ) : (
                              <span>{b.nights} night(s) • {b.guestCount} guest(s)</span>
                            )}
                          </td>
                          <td className="px-4 py-3.5">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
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
                          <td className="px-4 py-3.5">
                            <div className={`font-semibold ${b.paymentStatus === 'REFUNDED' ? 'text-sky-700' : 'text-slate-600'}`}>
                              {b.paymentStatus || 'PAID'}
                            </div>
                            {b.refundAmount > 0 && (
                              <div className="text-[10px] text-sky-700 font-semibold">
                                {b.currencySymbol || '₹'}{b.refundAmount.toLocaleString('en-IN')} ({b.refundPercent}%)
                              </div>
                            )}
                            {b.refundId && (
                              <div className="text-[10px] font-mono text-slate-400">{b.refundId}</div>
                            )}
                          </td>
                          <td className="px-4 py-3.5 text-right font-display font-extrabold text-slate-900">
                            {b.currencySymbol || '₹'}{(b.grandTotal || 0).toLocaleString('en-IN')}
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            {canCancel ? (
                              <button
                                type="button"
                                onClick={() => handleOpenCancel(b)}
                                className="px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-bold transition-colors whitespace-nowrap"
                              >
                                Cancel & Refund
                              </button>
                            ) : (
                              <span className="text-[11px] text-slate-400">
                                {b.status === 'CANCELLED' ? 'Cancelled' : '—'}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
                <p className="text-sm font-semibold text-slate-600">No bookings found for your account yet.</p>
                <p className="text-xs text-slate-400 mt-1">Explore Rajasthan palaces, Kerala houseboats, or tiger safaris to create your first booking.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col lg:flex-row">
      {/* Left Showcase Panel */}
      <div className="relative lg:w-1/2 min-h-[260px] lg:min-h-screen flex flex-col justify-between p-8 sm:p-12 text-white overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1600&q=80"
          alt="Taj Mahal at sunrise"
          className="absolute inset-0 w-full h-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950/90 via-slate-900/75 to-orange-950/75" />

        <div className="relative z-10 flex items-center justify-between">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-bold bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 px-4 py-2 rounded-xl transition-colors"
          >
            <Icon name="arrowLeft" className="w-4 h-4" />
            <span>Back to Home</span>
          </button>

          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-orange-500 via-sky-600 to-emerald-500 flex items-center justify-center">
              <Icon name="compass" className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-extrabold text-xl">
              Trip<span className="text-orange-400">Sync</span> India
            </span>
          </div>
        </div>

        <div className="relative z-10 my-8 lg:my-0 max-w-lg">
          <span className="inline-block text-xs font-bold uppercase tracking-wider bg-orange-500/20 text-orange-300 border border-orange-400/30 px-3 py-1 rounded-full mb-4">
            Incredible India Travel Club
          </span>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight">
            Your Gateway to <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-emerald-300">Incredible India</span>
          </h1>
          <p className="text-slate-300 text-sm sm:text-base mt-4 leading-relaxed">
            Sign in or create a free account to fast-track palace & safari checkouts, view all your reservation vouchers, and unlock member promo perks.
          </p>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-200">
            <div className="flex items-center gap-2.5 bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/10">
              <Icon name="check" className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Instant voucher history</span>
            </div>
            <div className="flex items-center gap-2.5 bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/10">
              <Icon name="sparkles" className="w-4 h-4 text-amber-400 shrink-0" />
              <span>20% off with EXPLORE20</span>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-400 hidden lg:block">
          © 2026 TripSync India • Secured with encrypted passwords
        </p>
      </div>

      {/* Right Auth Form Panel */}
      <div className="flex-1 bg-slate-50 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200/80 p-7 sm:p-9">
          {/* Tabs */}
          <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1.5 rounded-2xl mb-7">
            <button
              type="button"
              onClick={() => { setMode('login'); setError(''); }}
              className={`py-2.5 rounded-xl text-sm font-bold transition-all ${
                mode === 'login'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => { setMode('signup'); setError(''); }}
              className={`py-2.5 rounded-xl text-sm font-bold transition-all ${
                mode === 'signup'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Sign Up
            </button>
          </div>

          <h2 className="font-display text-2xl font-extrabold text-slate-900">
            {mode === 'login' ? 'Welcome Back, Traveler' : 'Create Your Account'}
          </h2>
          <p className="text-xs text-slate-500 mt-1 mb-6">
            {mode === 'login'
              ? 'Sign in with your email and password to manage your India trips.'
              : 'Join TripSync India in seconds—saved securely to MongoDB Atlas.'}
          </p>

          {sessionNotice && (
            <div className="mb-5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-800">
              {sessionNotice}
            </div>
          )}

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Full Name *</label>
                <div className="relative">
                  <Icon name="user" className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Address *</label>
              <div className="relative">
                <Icon name="mail" className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Phone Number (Optional)</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Password *</label>
              <div className="relative">
                <Icon name="lock" className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'signup' ? 'At least 6 characters' : 'Enter your password'}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-10 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  <Icon name={showPassword ? 'eyeOff' : 'eye'} className="w-4 h-4" />
                </button>
              </div>
            </div>

            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Confirm Password *</label>
                <div className="relative">
                  <Icon name="lock" className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || googleLoading}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-extrabold text-sm py-3.5 rounded-2xl shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 transition-all mt-2"
            >
              <span>
                {isSubmitting
                  ? (mode === 'login' ? 'Signing In...' : 'Creating Account...')
                  : (mode === 'login' ? 'Log In to TripSync' : 'Create Free Account')}
              </span>
              <Icon name="arrowRight" className="w-4 h-4" />
            </button>
          </form>

          {/* Google Identity Services Divider & Button */}
          <div className="my-5 flex items-center gap-3">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">or</span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>

          {googleClientId ? (
            <div className="space-y-2">
              {googleStatus === 'file_protocol' ? (
                <div className="p-3.5 rounded-2xl border border-amber-200 bg-amber-50 text-center">
                  <p className="text-xs font-bold text-amber-900">Open via Local Server for Google Sign-In</p>
                  <p className="text-[11px] text-amber-800 mt-1">
                    Google blocks Sign-In on <code className="bg-amber-100 px-1 rounded">file://</code> URLs. Run <code className="bg-amber-100 px-1 rounded">npm.cmd run dev</code> and open <code className="bg-amber-100 px-1 rounded">http://localhost:3000</code>.
                  </p>
                </div>
              ) : (
                <>
                  <div
                    ref={googleBtnRef}
                    className="w-full flex justify-center min-h-[44px]"
                  />
                  {googleStatus === 'loading' && (
                    <p className="text-center text-xs text-slate-400">
                      Loading Google Sign-In button...
                    </p>
                  )}
                  {googleStatus === 'error' && (
                    <div className="p-3 rounded-2xl border border-rose-200 bg-rose-50 text-center">
                      <p className="text-xs font-bold text-rose-800">Google Sign-In failed to load</p>
                      <p className="text-[11px] text-rose-700 mt-0.5">
                        Check internet access / ad-blockers and verify <code className="bg-rose-100 px-1 rounded">{window.location.origin}</code> is in Google Cloud Console Authorized JavaScript origins.
                      </p>
                    </div>
                  )}
                  {googleLoading && (
                    <p className="text-center text-xs font-semibold text-orange-600">
                      Verifying your Google account...
                    </p>
                  )}
                </>
              )}
            </div>
          ) : (
            <div className="p-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-center">
              <p className="text-xs font-bold text-slate-700">Google Sign-In Ready</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Paste your Client ID into <code className="bg-slate-200 px-1 py-0.5 rounded text-slate-800">google-config.js</code> to activate the Google button.
              </p>
            </div>
          )}

          <p className="text-center text-xs text-slate-500 mt-6">
            {mode === 'login' ? (
              <>
                New to TripSync India?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('signup'); setError(''); }}
                  className="font-bold text-orange-600 hover:underline"
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('login'); setError(''); }}
                  className="font-bold text-orange-600 hover:underline"
                >
                  Log in here
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};
