// Frontend API Service for TripSync India
// Connects React to the Backend API (configurable via VITE_API_BASE_URL)
// Separates network-offline fallbacks from real 401/409/402 server responses.

import { DESTINATIONS, TRAVEL_LISTINGS, TRAVEL_ITINERARIES } from '../data/travelData.js';

const API_BASE_URL = (
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL) ||
  (typeof window !== 'undefined' && window.TRIPSYNC_API_BASE_URL) ||
  'http://localhost:5000/api'
).replace(/\/$/, '');

export const SESSION_EXPIRED_EVENT = 'tripsync:session-expired';

export class ApiClientError extends Error {
  constructor(message, { status = 0, code = 'UNKNOWN_ERROR', details = null, isNetworkError = false } = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
    this.isNetworkError = isNetworkError;
  }
}

async function apiRequest(path, options = {}) {
  let res;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {})
      }
    });
  } catch {
    throw new ApiClientError(
      `Cannot connect to backend server (${API_BASE_URL}).`,
      { status: 0, code: 'NETWORK_OFFLINE', isNetworkError: true }
    );
  }

  let data = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }

  if (!res.ok) {
    if (res.status === 401 && (data.code === 'SESSION_EXPIRED' || data.code === 'AUTH_INVALID')) {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT, {
          detail: data.message || 'Your session has expired. Please log in again.'
        }));
      }
    }
    throw new ApiClientError(
      data.message || `Request failed (${res.status})`,
      {
        status: res.status,
        code: data.code || `HTTP_${res.status}`,
        details: data.details || null,
        isNetworkError: false
      }
    );
  }

  return data;
}

export function getHolderSessionId() {
  if (typeof window === 'undefined') return 'server';
  try {
    let sid = sessionStorage.getItem('tripsync_holder_session');
    if (!sid) {
      sid = `sess_${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem('tripsync_holder_session', sid);
    }
    return sid;
  } catch {
    return 'browser_client';
  }
}

export async function getDestinations() {
  try {
    const data = await apiRequest('/destinations');
    return data.data;
  } catch (error) {
    if (!error.isNetworkError) throw error;
    return DESTINATIONS;
  }
}

/**
 * Fetch listings with live MongoDB room inventory, optional date-overlap filtering, and pagination.
 */
export async function getListings(filters = {}) {
  try {
    const params = new URLSearchParams();
    if (filters.category && filters.category !== 'all') params.append('category', filters.category);
    if (filters.destination) params.append('destination', filters.destination);
    if (filters.search) params.append('search', filters.search);
    if (filters.priceFilter && filters.priceFilter !== 'all') params.append('priceFilter', filters.priceFilter);
    if (filters.sort) params.append('sort', filters.sort);
    if (filters.checkIn && filters.checkOut) {
      params.append('checkIn', filters.checkIn);
      params.append('checkOut', filters.checkOut);
    }
    if (filters.guests) params.append('guests', String(filters.guests));
    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));

    const qs = params.toString();
    const data = await apiRequest(`/listings${qs ? `?${qs}` : ''}`);
    return {
      items: data.data || [],
      total: data.total ?? (data.data || []).length,
      page: data.page ?? 1,
      totalPages: data.totalPages ?? 1,
      isLive: true
    };
  } catch (error) {
    if (!error.isNetworkError) throw error;
    let results = [...TRAVEL_LISTINGS];
    if (filters.category && filters.category !== 'all') {
      results = results.filter(i => i.type === filters.category);
    }
    if (filters.destination) {
      results = results.filter(i => i.location.toLowerCase().includes(filters.destination.toLowerCase()));
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      results = results.filter(i =>
        i.title.toLowerCase().includes(q) ||
        i.location.toLowerCase().includes(q) ||
        i.tagline.toLowerCase().includes(q)
      );
    }
    return { items: results, total: results.length, page: 1, totalPages: 1, isLive: false };
  }
}

export async function getListingById(id, { checkIn = '', checkOut = '' } = {}) {
  try {
    const params = new URLSearchParams();
    if (checkIn && checkOut) {
      params.append('checkIn', checkIn);
      params.append('checkOut', checkOut);
    }
    const qs = params.toString();
    const data = await apiRequest(`/listings/${encodeURIComponent(id)}${qs ? `?${qs}` : ''}`);
    return data.data;
  } catch (error) {
    if (!error.isNetworkError) throw error;
    return TRAVEL_LISTINGS.find(l => l.id === id) || null;
  }
}

export async function getItineraries() {
  try {
    const data = await apiRequest('/itineraries');
    return { items: data.data || TRAVEL_ITINERARIES, isLive: true };
  } catch (error) {
    if (!error.isNetworkError) throw error;
    return { items: TRAVEL_ITINERARIES, isLive: false };
  }
}

export async function getRoomInventory(itemId, { checkIn = '', checkOut = '' } = {}) {
  try {
    const params = new URLSearchParams();
    if (checkIn && checkOut) {
      params.append('checkIn', checkIn);
      params.append('checkOut', checkOut);
    }
    const qs = params.toString();
    const data = await apiRequest(`/inventory/${encodeURIComponent(itemId)}${qs ? `?${qs}` : ''}`);
    return { ...data.data, isLive: true };
  } catch (error) {
    if (error.isNetworkError || error.status === 503) {
      const item = TRAVEL_LISTINGS.find(l => l.id === itemId);
      return {
        itemId,
        rooms: item?.rooms || [],
        activeHolds: 0,
        isLive: false
      };
    }
    throw error;
  }
}

export async function acquireRoomHold({ itemId, roomId, checkInDate = null, checkOutDate = null }) {
  try {
    const res = await apiRequest('/holds', {
      method: 'POST',
      body: JSON.stringify({
        itemId,
        roomId,
        checkInDate,
        checkOutDate,
        holderSession: getHolderSessionId()
      })
    });
    return { ...res.data, isLive: true };
  } catch (error) {
    if (error.isNetworkError || error.status === 503) {
      return {
        holdToken: '',
        itemId,
        roomId,
        holdDurationSeconds: 600,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
        isLive: false
      };
    }
    throw error;
  }
}

export async function releaseRoomHold(holdToken) {
  if (!holdToken) return null;
  try {
    const res = await apiRequest(`/holds/${encodeURIComponent(holdToken)}/release`, {
      method: 'POST'
    });
    return res.data;
  } catch {
    return null;
  }
}

export async function submitBooking(bookingPayload) {
  try {
    const data = await apiRequest('/bookings', {
      method: 'POST',
      body: JSON.stringify(bookingPayload)
    });
    return data.data;
  } catch (error) {
    if (!error.isNetworkError) throw error;
    const refCode = `TS-IN-${Math.floor(100000 + Math.random() * 900000)}`;
    return {
      ...bookingPayload,
      refCode,
      status: 'CONFIRMED',
      paymentStatus: 'PAID',
      createdAt: new Date().toISOString()
    };
  }
}

// --- Payment Order & Verification ---
export async function createPaymentOrder(bookingPayload) {
  try {
    const res = await apiRequest('/payments/create-order', {
      method: 'POST',
      body: JSON.stringify(bookingPayload)
    });
    return { ...res.data, isLive: true };
  } catch (error) {
    if (!error.isNetworkError) throw error;
    const refCode = `TS-IN-${Math.floor(100000 + Math.random() * 900000)}`;
    return {
      isLive: false,
      booking: {
        ...bookingPayload,
        refCode,
        status: 'CONFIRMED',
        paymentStatus: 'PAID'
      },
      order: null
    };
  }
}

export async function verifyPayment(payload) {
  const res = await apiRequest('/payments/verify', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  return res.data;
}

export async function simulateTestPayment(orderId, outcome = 'success') {
  const res = await apiRequest('/payments/simulate-complete', {
    method: 'POST',
    body: JSON.stringify({ orderId, outcome })
  });
  return res.data;
}

// --- Admin APIs ---
export async function getAdminOverview(token = '') {
  const res = await apiRequest('/admin/overview', {
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });
  return res.data;
}

export async function createAdminHotel(payload, token = '') {
  const res = await apiRequest('/admin/hotels', {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: JSON.stringify(payload)
  });
  return res;
}

export async function addAdminRoom(itemId, payload, token = '') {
  const res = await apiRequest(`/admin/hotels/${encodeURIComponent(itemId)}/rooms`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: JSON.stringify(payload)
  });
  return res;
}

export async function adminCancelBooking(refCode, { token = '', reason = '' } = {}) {
  return apiRequest(`/admin/bookings/${encodeURIComponent(refCode)}/cancel`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: JSON.stringify({ reason })
  });
}

export async function getCancellationQuote(refCode) {
  const res = await apiRequest(`/bookings/${encodeURIComponent(refCode)}/cancellation-quote`);
  return res.data;
}

export async function cancelBooking(refCode, { token = '', email = '', reason = '' } = {}) {
  if (token) {
    return apiRequest(`/auth/bookings/${encodeURIComponent(refCode)}/cancel`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ reason })
    });
  }
  return apiRequest(`/bookings/${encodeURIComponent(refCode)}/cancel`, {
    method: 'POST',
    body: JSON.stringify({ email, reason })
  });
}

export async function subscribeNewsletter(email) {
  try {
    return await apiRequest('/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email })
    });
  } catch (error) {
    if (!error.isNetworkError) throw error;
    return { success: true, message: `Subscribed successfully! Welcome, ${email}` };
  }
}

export async function signupUser(payload) {
  return apiRequest('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export async function loginUser(payload) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export async function loginWithGoogle(credential) {
  return apiRequest('/auth/google', {
    method: 'POST',
    body: JSON.stringify({ credential })
  });
}

export async function getProfile(token) {
  const data = await apiRequest('/auth/me', {
    headers: { Authorization: `Bearer ${token}` }
  });
  return data.data;
}

export async function getMyBookings(token) {
  const data = await apiRequest('/auth/bookings', {
    headers: { Authorization: `Bearer ${token}` }
  });
  return data.data || [];
}
