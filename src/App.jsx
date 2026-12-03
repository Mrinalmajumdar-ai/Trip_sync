import React, { useState, useEffect, useMemo, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { CURRENCIES, TRAVEL_LISTINGS, TRAVEL_ITINERARIES } from './data/travelData';
import {
  subscribeNewsletter,
  getListings,
  getListingById,
  getItineraries,
  getProfile,
  SESSION_EXPIRED_EVENT
} from './services/api';
import { useClientRouter } from './utils/router';
import { Icon } from './components/Icons';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Destinations } from './components/Destinations';
import { ListingCard } from './components/ListingCard';
import { DetailsModal } from './components/DetailsModal';
import { BookingModal } from './components/BookingModal';
import { BookingReceiptModal } from './components/BookingReceiptModal';
import { WishlistDrawer } from './components/WishlistDrawer';
import { AuthPage } from './components/AuthPage';
import { AdminDashboard } from './components/AdminDashboard';
import { Itineraries } from './components/Itineraries';
import { Testimonials } from './components/Testimonials';
import { FAQ } from './components/FAQ';
import { Footer } from './components/Footer';

export function App() {
  const { route, navigate } = useClientRouter();
  const [currency, setCurrency] = useState('INR');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [destinationFilter, setDestinationFilter] = useState('');
  const [priceFilter, setPriceFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recommended');
  const [checkInDate, setCheckInDate] = useState('2026-12-10');
  const [checkOutDate, setCheckOutDate] = useState('2026-12-14');
  const [dateFilterActive, setDateFilterActive] = useState(false);
  const [guestFilter, setGuestFilter] = useState(2);
  const [listings, setListings] = useState(TRAVEL_LISTINGS);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [listingsLive, setListingsLive] = useState(false);
  const [listingsError, setListingsError] = useState('');
  const [itineraries, setItineraries] = useState(TRAVEL_ITINERARIES);
  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('tripsync_india_wishlist') || '[]');
    } catch (e) {
      return [];
    }
  });
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [detailsItem, setDetailsItem] = useState(null);
  const [bookingItem, setBookingItem] = useState(null);
  const [bookingSuccessData, setBookingSuccessData] = useState(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const [visibleCount, setVisibleCount] = useState(12);
  const [sessionNotice, setSessionNotice] = useState('');
  const [authState, setAuthState] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('tripsync_india_auth') || 'null');
    } catch (e) {
      return null;
    }
  });

  const authView = route.name === 'login' || route.name === 'signup' || route.name === 'account'
    ? (route.name === 'signup' ? 'signup' : 'login')
    : null;

  const loadCatalogData = useCallback(async (opts = {}) => {
    const useCheckIn = opts.checkIn !== undefined ? opts.checkIn : (dateFilterActive ? checkInDate : '');
    const useCheckOut = opts.checkOut !== undefined ? opts.checkOut : (dateFilterActive ? checkOutDate : '');
    const useGuests = opts.guests !== undefined ? opts.guests : (dateFilterActive ? guestFilter : 1);

    setListingsLoading(true);
    setListingsError('');
    try {
      const [listingRes, itinRes] = await Promise.all([
        getListings({ checkIn: useCheckIn, checkOut: useCheckOut, guests: useGuests }),
        getItineraries()
      ]);
      setListings(listingRes.items);
      setListingsLive(listingRes.isLive);
      setItineraries(itinRes.items);
    } catch (err) {
      setListingsError(err.message || 'Unable to sync live room availability.');
      setListings(TRAVEL_LISTINGS);
      setListingsLive(false);
    } finally {
      setListingsLoading(false);
    }
  }, [dateFilterActive, checkInDate, checkOutDate, guestFilter]);

  useEffect(() => {
    loadCatalogData();
  }, [loadCatalogData]);

  // Verify existing auth token on startup & listen for 401 SESSION_EXPIRED globally
  useEffect(() => {
    const handleSessionExpired = (event) => {
      setAuthState(null);
      setSessionNotice(event?.detail || 'Your session has expired. Please log in again.');
      navigate('/login', { replace: true });
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
  }, [navigate]);

  useEffect(() => {
    if (!authState?.token) return;
    getProfile(authState.token)
      .then((user) => {
        setAuthState(prev => (prev ? { ...prev, user } : prev));
      })
      .catch((err) => {
        if (err?.status === 401) {
          setAuthState(null);
          setSessionNotice(err.message || 'Your session expired. Please log in again.');
          navigate('/login', { replace: true });
        }
      });
  }, []);

  // Sync client-side routes (/stays/:id, /itineraries, /account guard)
  useEffect(() => {
    if (route.name === 'account' && !authState?.user) {
      setSessionNotice('Please log in to view your account and saved bookings.');
      navigate('/login', { replace: true });
      return;
    }
    if (route.name === 'stay' && route.params.id) {
      const localMatch = listings.find(item => item.id === route.params.id);
      if (localMatch) {
        setDetailsItem(localMatch);
      } else {
        getListingById(route.params.id)
          .then((found) => {
            if (found) setDetailsItem(found);
          })
          .catch(() => {});
      }
    } else if (route.name === 'home') {
      setDetailsItem(null);
    } else if (route.name === 'itineraries') {
      setTimeout(() => {
        const el = document.getElementById('itineraries');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  }, [route.name, route.params.id, authState?.user]);

  const handleRoomInventoryChange = useCallback((itemId, roomId, nextAvailable) => {
    setListings(prev => prev.map(item => {
      if (item.id !== itemId || !Array.isArray(item.rooms)) return item;
      return {
        ...item,
        rooms: item.rooms.map(r => (r.id === roomId ? { ...r, availableRooms: nextAvailable } : r))
      };
    }));
  }, []);

  useEffect(() => {
    setVisibleCount(12);
  }, [selectedCategory, searchQuery, destinationFilter, priceFilter, sortBy]);

  useEffect(() => {
    try {
      if (authState) {
        localStorage.setItem('tripsync_india_auth', JSON.stringify(authState));
      } else {
        localStorage.removeItem('tripsync_india_auth');
      }
    } catch (e) {}
  }, [authState]);

  useEffect(() => {
    setVisibleCount(12);
  }, [selectedCategory, searchQuery, destinationFilter, priceFilter, sortBy]);

  useEffect(() => {
    try {
      localStorage.setItem('tripsync_india_wishlist', JSON.stringify(wishlist));
    } catch (e) {}
  }, [wishlist]);

  // Lock body scroll when any modal or drawer is open
  useEffect(() => {
    const isAnyModalOpen = detailsItem || bookingItem || bookingSuccessData || isWishlistOpen;
    if (isAnyModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [detailsItem, bookingItem, bookingSuccessData, isWishlistOpen]);

  // Handle ESC key to dismiss any active modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (bookingSuccessData) setBookingSuccessData(null);
        else if (bookingItem) setBookingItem(null);
        else if (detailsItem) setDetailsItem(null);
        else if (isWishlistOpen) setIsWishlistOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [bookingSuccessData, bookingItem, detailsItem, isWishlistOpen]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const formatPrice = (baseInr) => {
    const curr = CURRENCIES[currency] || CURRENCIES.INR;
    const converted = Math.round(baseInr * curr.rate);
    return `${curr.symbol}${converted.toLocaleString('en-IN')}`;
  };

  const toggleWishlist = (item, e) => {
    if (e) e.stopPropagation();
    const exists = wishlist.some(i => i.id === item.id);
    if (exists) {
      setWishlist(wishlist.filter(i => i.id !== item.id));
      showToast(`Removed "${item.title.substring(0, 24)}..." from Wishlist`);
    } else {
      setWishlist([...wishlist, item]);
      showToast(`Added to your saved India trips ❤️`);
    }
  };

  const filteredListings = useMemo(() => {
    return listings.filter(item => {
      if (selectedCategory !== 'all' && item.type !== selectedCategory) return false;

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchTitle = item.title.toLowerCase().includes(query);
        const matchLoc = item.location.toLowerCase().includes(query);
        const matchTagline = item.tagline.toLowerCase().includes(query);
        const matchAmenity = item.amenities.some(a => a.toLowerCase().includes(query));
        if (!matchTitle && !matchLoc && !matchTagline && !matchAmenity) return false;
      }

      if (destinationFilter) {
        if (!item.location.toLowerCase().includes(destinationFilter.toLowerCase())) return false;
      }

      if (priceFilter === 'under10k' && item.price >= 10000) return false;
      if (priceFilter === '10kto25k' && (item.price < 10000 || item.price > 25000)) return false;
      if (priceFilter === 'over25k' && item.price <= 25000) return false;

      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return b.featured ? 1 : -1;
    });
  }, [listings, selectedCategory, searchQuery, destinationFilter, priceFilter, sortBy]);

  const handleHeroSearch = (type, destQuery, searchMeta = {}) => {
    if (type) setSelectedCategory(type);
    if (destQuery !== undefined) setSearchQuery(destQuery);
    if (searchMeta.checkInDate && searchMeta.checkOutDate) {
      setCheckInDate(searchMeta.checkInDate);
      setCheckOutDate(searchMeta.checkOutDate);
      setGuestFilter(searchMeta.guests || 2);
      setDateFilterActive(true);
      loadCatalogData({
        checkIn: searchMeta.checkInDate,
        checkOut: searchMeta.checkOutDate,
        guests: searchMeta.guests || 2
      });
    }
    const target = document.getElementById('catalog-section');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleAuthSuccess = (authData, message) => {
    setAuthState(authData);
    setSessionNotice('');
    navigate('/');
    showToast(message || `Welcome, ${authData.user.name}!`);
  };

  const handleLogout = () => {
    setAuthState(null);
    setSessionNotice('');
    navigate('/');
    showToast('Signed out successfully.');
  };

  if (route.name === 'admin') {
    return (
      <AdminDashboard
        authToken={authState?.token || ''}
        onBack={() => navigate('/')}
        onCatalogUpdated={() => loadCatalogData()}
      />
    );
  }

  if (authView) {
    return (
      <AuthPage
        initialMode={authView}
        sessionNotice={sessionNotice}
        currentUser={authState?.user || null}
        authToken={authState?.token || null}
        onAuthSuccess={handleAuthSuccess}
        onLogout={handleLogout}
        onBack={() => {
          setSessionNotice('');
          navigate('/');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col font-sans">
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-slate-700 animate-bounce">
          <Icon name="sparkles" className="w-5 h-5 text-amber-400" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Top Banner */}
      <div className="bg-gradient-to-r from-orange-600 via-sky-600 to-emerald-700 text-white text-xs md:text-sm py-2 px-4 text-center font-medium">
        <span>🇮🇳 Explore Incredible India: Use promo code <span className="underline font-bold tracking-wider bg-white/20 px-2 py-0.5 rounded">EXPLORE20</span> for 20% off all palace stays, tiger safaris & houseboats!</span>
      </div>

      <Navbar
        currency={currency}
        onCurrencyChange={setCurrency}
        wishlistCount={wishlist.length}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        mobileNavOpen={mobileNavOpen}
        setMobileNavOpen={setMobileNavOpen}
        currentUser={authState?.user || null}
        onOpenAuth={(mode = 'login') => {
          setSessionNotice('');
          navigate(`/${mode}`);
        }}
        onOpenAdmin={() => navigate('/admin')}
        onLogout={handleLogout}
      />

      <Hero
        onSearch={handleHeroSearch}
        onTagSelect={(spot) => {
          setSearchQuery(spot);
          setDestinationFilter(spot);
          const el = document.getElementById('catalog-section');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* Trust Badges */}
      <section className="bg-white py-10 border-b border-slate-100 shadow-sm relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="flex items-center gap-4 p-3 rounded-2xl hover:bg-slate-50 transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                <Icon name="shield" className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Best Indian Price Guarantee</h4>
                <p className="text-xs text-slate-500 mt-0.5">Matched or refunded instantly</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-3 rounded-2xl hover:bg-slate-50 transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                <Icon name="check" className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">100% Free Cancellation</h4>
                <p className="text-xs text-slate-500 mt-0.5">Full refund up to 48 hrs</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-3 rounded-2xl hover:bg-slate-50 transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                <Icon name="sparkles" className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Ministry Vetted Stays</h4>
                <p className="text-xs text-slate-500 mt-0.5">4.8+ rated heritage & luxury</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-3 rounded-2xl hover:bg-slate-50 transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center shrink-0">
                <Icon name="compass" className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">24/7 Pan-India Support</h4>
                <p className="text-xs text-slate-500 mt-0.5">Direct on-ground assistance</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Destinations
        destinationFilter={destinationFilter}
        onSelectDestination={(dest) => {
          setDestinationFilter(dest);
          setSearchQuery(dest);
          const el = document.getElementById('catalog-section');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
        onReset={() => {
          setDestinationFilter('');
          setSearchQuery('');
        }}
      />

      {/* Main Catalog */}
      <section id="catalog-section" className="py-16 bg-white border-t border-slate-200 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <span className="text-orange-600 text-xs font-bold uppercase tracking-wider">Curated Pan-India Tourism</span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1">
              Palaces, Safaris, Flights & Rentals
            </h2>
            <p className="text-slate-600 text-sm mt-2">
              Explore verified heritage palaces, backwater houseboats, tiger reserve lodges, and off-road 4x4s across India.
            </p>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
            {[
              { id: 'all', label: 'All India Stays', icon: 'sparkles' },
              { id: 'hotel', label: 'Palaces & Resorts', icon: 'hotel' },
              { id: 'tour', label: 'Safaris & Treks', icon: 'tour' },
              { id: 'flight', label: 'Flight Combos', icon: 'plane' },
              { id: 'car', label: 'Thar & Car Rentals', icon: 'car' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setSelectedCategory(tab.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-bold transition-all shadow-sm ${
                  selectedCategory === tab.id
                    ? 'bg-slate-900 text-white shadow-slate-900/20'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                }`}
              >
                <Icon name={tab.icon} className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Filter Bar */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 mb-10 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="relative w-full md:w-80">
              <Icon name="search" className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search city (e.g. Udaipur, Goa, Leh)..."
                className="w-full bg-white pl-10 pr-4 py-2.5 rounded-xl text-sm border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-slate-800"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="absolute right-3 top-3 text-slate-400 hover:text-slate-600">
                  <Icon name="x" className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                <span>Budget:</span>
                <select
                  value={priceFilter}
                  onChange={(e) => setPriceFilter(e.target.value)}
                  className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-orange-500 cursor-pointer"
                >
                  <option value="all">All Prices</option>
                  <option value="under10k">Under ₹10,000</option>
                  <option value="10kto25k">₹10,000 - ₹25,000</option>
                  <option value="over25k">₹25,000+</option>
                </select>
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                <span>Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-orange-500 cursor-pointer"
                >
                  <option value="recommended">Featured First</option>
                  <option value="rating">Highest Rated</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                <span>Dates:</span>
                <input
                  type="date"
                  value={checkInDate}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-800"
                />
                <span>→</span>
                <input
                  type="date"
                  value={checkOutDate}
                  min={checkInDate}
                  onChange={(e) => setCheckOutDate(e.target.value)}
                  className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-800"
                />
                <button
                  type="button"
                  onClick={() => {
                    setDateFilterActive(true);
                    loadCatalogData({ checkIn: checkInDate, checkOut: checkOutDate, guests: guestFilter });
                  }}
                  className="px-3 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-[11px]"
                >
                  Check Dates
                </button>
              </div>

              {(searchQuery || destinationFilter || priceFilter !== 'all' || selectedCategory !== 'all' || dateFilterActive) && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setDestinationFilter('');
                    setPriceFilter('all');
                    setSelectedCategory('all');
                    if (dateFilterActive) {
                      setDateFilterActive(false);
                      loadCatalogData({ checkIn: '', checkOut: '', guests: 1 });
                    }
                  }}
                  className="text-xs font-bold text-rose-600 hover:text-rose-700 underline px-2 py-1"
                >
                  Clear All
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-500 mb-6">
            <div className="flex items-center gap-2.5">
              <span>
                Showing {Math.min(visibleCount, filteredListings.length)} of {filteredListings.length} verified experiences in India
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                listingsLive ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'
              }`}>
                {listingsLive ? '● Live Atlas Inventory' : '○ Offline Preview Mode'}
              </span>
            </div>
            {destinationFilter && (
              <span className="bg-orange-50 text-orange-700 px-3 py-1 rounded-full border border-orange-200 flex items-center gap-1.5">
                Location: <strong>{destinationFilter}</strong>
                <button onClick={() => setDestinationFilter('')} className="hover:text-orange-900">
                  <Icon name="x" className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>

          {listingsError && (
            <div className="mb-6 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900 flex items-center justify-between gap-3">
              <span>{listingsError} (Showing cached catalog)</span>
              <button
                type="button"
                onClick={loadCatalogData}
                className="px-3 py-1.5 rounded-xl bg-amber-600 text-white font-bold text-[11px]"
              >
                Retry Live Sync
              </button>
            </div>
          )}

          {listingsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <div key={idx} className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm animate-pulse">
                  <div className="h-60 bg-slate-200" />
                  <div className="p-6 space-y-3">
                    <div className="h-3 bg-slate-200 rounded w-1/2" />
                    <div className="h-5 bg-slate-200 rounded w-3/4" />
                    <div className="h-3 bg-slate-100 rounded w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredListings.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredListings.slice(0, visibleCount).map(item => (
                  <ListingCard
                    key={item.id}
                    item={item}
                    formatPrice={formatPrice}
                    isWishlisted={wishlist.some(w => w.id === item.id)}
                    onToggleWishlist={toggleWishlist}
                    onViewDetails={() => {
                      setDetailsItem(item);
                      navigate(`/stays/${encodeURIComponent(item.id)}`);
                    }}
                    onBookNow={() => setBookingItem(item)}
                  />
                ))}
              </div>

              {filteredListings.length > visibleCount && (
                <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setVisibleCount(c => c + 12)}
                    className="px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all"
                  >
                    Load 12 More ({filteredListings.length - visibleCount} remaining)
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleCount(filteredListings.length)}
                    className="px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
                  >
                    Show All {filteredListings.length}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-16 bg-slate-50 rounded-3xl border border-dashed border-slate-300">
              <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-500">
                <Icon name="search" className="w-8 h-8" />
              </div>
              <h3 className="font-display font-bold text-xl text-slate-800">No matching Indian destinations found</h3>
              <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                Try searching for "Goa", "Udaipur", "Kerala", "Kashmir", or "Tiger Safari".
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setDestinationFilter('');
                  setPriceFilter('all');
                  setSelectedCategory('all');
                }}
                className="mt-6 bg-orange-500 text-white font-bold text-sm px-6 py-2.5 rounded-xl hover:bg-orange-600 transition-colors"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </div>
      </section>

      <Itineraries
        itineraries={itineraries}
        forceExpanded={route.name === 'itineraries'}
        onDownloadItinerary={(itin) => {
          showToast(`Itinerary for "${itin.title}" saved to your briefing!`);
        }}
      />

      <Testimonials />

      {/* Special Offer Banner */}
      <section className="py-12 bg-gradient-to-r from-slate-900 via-orange-950 to-slate-900 text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <span className="bg-orange-500 text-white text-xs font-extrabold uppercase px-3 py-1 rounded-full tracking-wider">
              India Tourism Seasonal Perk
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-3">
              Get 20% Off Your First Indian Stay or Safari
            </h3>
            <p className="text-slate-300 text-sm mt-1 max-w-xl">
              Enter coupon code <strong className="text-amber-300 underline">EXPLORE20</strong> in checkout for instant savings across all verified Indian properties!
            </p>
          </div>

          <a
            href="#catalog-section"
            className="bg-white hover:bg-slate-100 text-slate-900 font-extrabold text-sm px-8 py-3.5 rounded-2xl shadow-xl transition-all shrink-0 hover:scale-105"
          >
            Browse Indian Stays
          </a>
        </div>
      </section>

      <FAQ />

      {/* Newsletter */}
      <section className="py-16 bg-white border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="w-14 h-14 bg-orange-50 text-orange-600 rounded-3xl flex items-center justify-center mx-auto mb-4">
            <Icon name="compass" className="w-8 h-8" />
          </div>
          <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            Join The TripSync India Travel Club
          </h3>
          <p className="text-slate-600 text-sm max-w-lg mx-auto mt-2 mb-8">
            Receive secret palace weekend rates, seasonal tiger safari alerts, and festive flash sales in your inbox.
          </p>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const input = form.elements.email;
              if (input && input.value) {
                const res = await subscribeNewsletter(input.value);
                showToast(res.message || `Subscribed successfully! Welcome to TripSync India, ${input.value}`);
                if (res.success !== false) {
                  input.value = '';
                }
              }
            }}
            className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
          >
            <input
              type="email"
              name="email"
              required
              placeholder="Enter your email address..."
              className="flex-1 bg-slate-50 border border-slate-300 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <button
              type="submit"
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm px-6 py-3 rounded-2xl shadow-md shadow-orange-500/20 transition-all hover:shadow-lg"
            >
              Subscribe Free
            </button>
          </form>
          <p className="text-[11px] text-slate-400 mt-3">Zero spam. Unsubscribe at any time with one click.</p>
        </div>
      </section>

      <Footer
        onSelectCategory={setSelectedCategory}
        onFilterDestination={(dest) => {
          setDestinationFilter(dest);
          setSearchQuery(dest);
          const el = document.getElementById('catalog-section');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {isWishlistOpen && (
        <WishlistDrawer
          wishlist={wishlist}
          formatPrice={formatPrice}
          onClose={() => setIsWishlistOpen(false)}
          onRemove={(item) => toggleWishlist(item)}
          onBook={(item) => {
            setIsWishlistOpen(false);
            setBookingItem(item);
          }}
        />
      )}

      {detailsItem && (
        <DetailsModal
          item={detailsItem}
          checkInDate={dateFilterActive ? checkInDate : ''}
          checkOutDate={dateFilterActive ? checkOutDate : ''}
          formatPrice={formatPrice}
          isWishlisted={wishlist.some(w => w.id === detailsItem.id)}
          onToggleWishlist={() => toggleWishlist(detailsItem)}
          onClose={() => {
            setDetailsItem(null);
            if (route.name === 'stay') navigate('/');
          }}
          onBookNow={(selectedRoom, updatedRooms) => {
            const baseItem = updatedRooms ? { ...detailsItem, rooms: updatedRooms } : detailsItem;
            const item = selectedRoom
              ? { ...baseItem, selectedRoom, price: selectedRoom.price }
              : baseItem;
            setDetailsItem(null);
            if (route.name === 'stay') navigate('/');
            setBookingItem(item);
          }}
        />
      )}

      {bookingItem && (
        <BookingModal
          item={bookingItem}
          currency={currency}
          formatPrice={formatPrice}
          currentUser={authState?.user || null}
          initialCheckIn={checkInDate}
          initialCheckOut={checkOutDate}
          initialGuests={guestFilter}
          onInventoryChange={handleRoomInventoryChange}
          onClose={() => setBookingItem(null)}
          onSuccess={(data) => {
            setBookingItem(null);
            setBookingSuccessData(data);
            try {
              confetti({
                particleCount: 120,
                spread: 80,
                origin: { y: 0.6 }
              });
            } catch {
              // Ignore confetti errors in headless/reduced environments
            }
          }}
        />
      )}

      {bookingSuccessData && (
        <BookingReceiptModal
          data={bookingSuccessData}
          onClose={() => setBookingSuccessData(null)}
        />
      )}
    </div>
  );
}
export default App;
