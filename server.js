import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { DESTINATIONS, TRAVEL_LISTINGS, TESTIMONIALS, TRAVEL_ITINERARIES, FAQS } from '../src/data/travelData.js';
import Booking from './models/booking.js';
import Subscriber from './models/subscriber.js';
import User from './models/user.js';
import RoomHold from './models/roomHold.js';
import RoomInventory from './models/roomInventory.js';
import {
  HOLD_DURATION_MS,
  ApiError,
  getAllListings,
  ensureInventorySeeded,
  acquireRoomHold,
  releaseRoomHold,
  getLiveInventoryForItem,
  enrichListingsWithLiveInventory,
  createAtomicBooking,
  finalizeBookingPayment,
  cancelBookingWithRefund,
  applyRefundWebhook,
  createAdminHotel,
  addRoomToHotel
} from './services/inventoryService.js';
import {
  getRazorpayConfig,
  createPaymentOrder,
  verifyPaymentSignature,
  signSimulatedTestPayment,
  verifyWebhookSignature,
  calculateRefundPolicy
} from './services/paymentService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });
const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 5000;
const AUTH_SECRET = process.env.JWT_SECRET || 'tripsync-india-local-secret-change-in-prod';

function getConfiguredGoogleClientId() {
  if (process.env.GOOGLE_CLIENT_ID && !process.env.GOOGLE_CLIENT_ID.includes('YOUR_GOOGLE_CLIENT_ID')) {
    return process.env.GOOGLE_CLIENT_ID.trim();
  }
  const candidates = [
    path.resolve(__dirname, '../public/google-config.js'),
    path.resolve(__dirname, '../google-config.js')
  ];
  for (const configPath of candidates) {
    try {
      const content = fs.readFileSync(configPath, 'utf8');
      const match = content.match(/TRIPSYNC_GOOGLE_CLIENT_ID\s*=\s*['"]([^'"]+)['"]/);
      if (match && match[1] && !match[1].includes('YOUR_GOOGLE_CLIENT_ID')) {
        return match[1].trim();
      }
    } catch {
      // Fallback when google-config.js is not present
    }
  }
  return '';
}

function serializeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    avatar: user.avatar || '',
    authProvider: user.authProvider || 'local'
  };
}

// Password & token helpers (Node built-in crypto)
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  const [salt, keyHex] = (storedHash || '').split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function signAuthToken(user) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify({
    sub: user._id.toString(),
    email: user.email,
    name: user.name,
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7
  })).toString('base64url');
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(`${header}.${payload}`).digest('base64url');
  return `${header}.${payload}.${sig}`;
}

function inspectAuthToken(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return { valid: false, expired: false, decoded: null };
    const [header, payload, sig] = parts;
    const expectedSig = crypto.createHmac('sha256', AUTH_SECRET).update(`${header}.${payload}`).digest('base64url');
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
      return { valid: false, expired: false, decoded: null };
    }
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) {
      return { valid: false, expired: true, decoded: null };
    }
    return { valid: true, expired: false, decoded };
  } catch {
    return { valid: false, expired: false, decoded: null };
  }
}

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  if (!token) {
    return res.status(401).json({ success: false, code: 'AUTH_REQUIRED', message: 'Authentication required. Please log in.' });
  }
  const { valid, expired, decoded } = inspectAuthToken(token);
  if (expired) {
    return res.status(401).json({ success: false, code: 'SESSION_EXPIRED', message: 'Your session has expired. Please log in again.' });
  }
  if (!valid || !decoded) {
    return res.status(401).json({ success: false, code: 'AUTH_INVALID', message: 'Invalid session token. Please log in again.' });
  }
  req.user = decoded;
  next();
}

// Middleware
function normalizeOrigin(origin = '') {
  return origin.trim().replace(/\/+$/, '');
}

function isOriginAllowed(requestOrigin, allowedPatterns) {
  if (!requestOrigin || allowedPatterns.length === 0) return true;
  const normalized = normalizeOrigin(requestOrigin);
  return allowedPatterns.some(pattern => {
    if (pattern === '*') return true;
    if (pattern.includes('*')) {
      const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
      return new RegExp(`^${escaped}$`, 'i').test(normalized);
    }
    return pattern.toLowerCase() === normalized.toLowerCase();
  });
}

const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map(normalizeOrigin)
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (isOriginAllowed(origin, allowedOrigins)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true
}));
app.use(express.json({
  verify: (req, _res, buf) => {
    if (req.originalUrl === '/api/payments/webhook') {
      req.rawBody = buf.toString('utf8');
    }
  }
}));

function requireAdmin(req, res, next) {
  const adminList = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map(e => e.trim().toLowerCase())
    .filter(Boolean);

  if (adminList.length === 0) {
    // Demo mode: open when ADMIN_EMAILS isn't restricted in .env
    return next();
  }
  return requireAuth(req, res, () => {
    if (!adminList.includes((req.user?.email || '').toLowerCase())) {
      return res.status(403).json({ success: false, code: 'ADMIN_FORBIDDEN', message: 'Admin access required.' });
    }
    next();
  });
}

// Connect to MongoDB Atlas
const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
  console.error('❌ MONGODB_URI is not set in server/.env');
} else {
  mongoose.connect(mongoUri, { dbName: 'tripsync' })
    .then(async () => {
      console.log('✅ Connected to MongoDB Atlas');
      await ensureInventorySeeded();
      console.log('✅ Room inventory seeded & synchronized');
    })
    .catch(err => console.error('❌ MongoDB connection error:', err));
}

// ==========================================
// 0. AUTHENTICATION ENDPOINTS (SIGN UP / LOGIN)
// ==========================================
// POST /api/auth/signup
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { name, email, phone = '', password } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Full name is required.' });
    }
    if (!email || !email.includes('@')) {
      return res.status(400).json({ success: false, message: 'A valid email address is required.' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists. Please log in.' });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      passwordHash: hashPassword(password)
    });

    const token = signAuthToken(user);
    res.status(201).json({
      success: true,
      message: `Welcome to TripSync India, ${user.name}!`,
      data: {
        token,
        user: serializeUser(user)
      }
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ success: false, message: 'Failed to create account. Please try again.' });
  }
});

// POST /api/auth/login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }
    if (!user.passwordHash) {
      return res.status(401).json({
        success: false,
        message: 'This account uses Google Sign-In. Please click "Continue with Google".'
      });
    }
    if (!verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = signAuthToken(user);
    res.json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      data: {
        token,
        user: serializeUser(user)
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Login failed. Please try again.' });
  }
});

// POST /api/auth/google (Verify Google Identity Services ID token)
app.post('/api/auth/google', async (req, res) => {
  try {
    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ success: false, message: 'Google credential token is required.' });
    }

    const verifyRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
    );
    if (!verifyRes.ok) {
      return res.status(401).json({ success: false, message: 'Invalid or expired Google credential.' });
    }

    const tokenInfo = await verifyRes.json();
    const expectedClientId = getConfiguredGoogleClientId();
    if (expectedClientId && tokenInfo.aud !== expectedClientId) {
      return res.status(401).json({ success: false, message: 'Google token audience does not match configured Client ID.' });
    }

    const isVerified = tokenInfo.email_verified === true || tokenInfo.email_verified === 'true';
    if (!tokenInfo.email || !isVerified) {
      return res.status(401).json({ success: false, message: 'Google account email is not verified.' });
    }

    const normalizedEmail = tokenInfo.email.trim().toLowerCase();
    let user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      user = await User.create({
        name: (tokenInfo.name || normalizedEmail.split('@')[0]).trim(),
        email: normalizedEmail,
        authProvider: 'google',
        googleId: tokenInfo.sub || '',
        avatar: tokenInfo.picture || ''
      });
    } else {
      let dirty = false;
      if (!user.googleId && tokenInfo.sub) {
        user.googleId = tokenInfo.sub;
        dirty = true;
      }
      if (!user.avatar && tokenInfo.picture) {
        user.avatar = tokenInfo.picture;
        dirty = true;
      }
      if (dirty) await user.save();
    }

    const token = signAuthToken(user);
    res.json({
      success: true,
      message: `Signed in with Google as ${user.name}!`,
      data: {
        token,
        user: serializeUser(user)
      }
    });
  } catch (error) {
    console.error('Google auth error:', error);
    res.status(500).json({ success: false, message: 'Google authentication failed. Please try again.' });
  }
});

// GET /api/auth/me
app.get('/api/auth/me', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.sub).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    res.json({
      success: true,
      data: serializeUser(user)
    });
  } catch (error) {
    console.error('Auth profile error:', error);
    res.status(500).json({ success: false, message: 'Failed to load profile.' });
  }
});

// GET /api/auth/bookings (Bookings belonging to the logged-in user's email)
app.get('/api/auth/bookings', requireAuth, async (req, res) => {
  try {
    const bookings = await Booking.find({ guestEmail: req.user.email.toLowerCase() }).sort({ createdAt: -1 });
    res.json({ success: true, count: bookings.length, data: bookings });
  } catch (error) {
    console.error('Error loading user bookings:', error);
    res.status(500).json({ success: false, message: 'Failed to load your bookings.' });
  }
});

// POST /api/auth/bookings/:refCode/cancel (Cancel logged-in user's booking & process refund)
app.post('/api/auth/bookings/:refCode/cancel', requireAuth, async (req, res) => {
  try {
    const result = await cancelBookingWithRefund({
      refCode: req.params.refCode,
      requesterEmail: req.user.email,
      isAdmin: false,
      reason: req.body?.reason || 'Cancelled by traveler'
    });
    res.json({
      success: true,
      message: result.refund.amount > 0 || result.refund.amountInr > 0
        ? `Booking cancelled & refund of ₹${(result.refund.amountInr ?? result.booking.refundAmount).toLocaleString('en-IN')} initiated (${result.refund.refundId}).`
        : 'Booking cancelled and room availability restored.',
      data: result
    });
  } catch (error) {
    if (error instanceof ApiError) {
      return res.status(error.status).json({ success: false, code: error.code, message: error.message });
    }
    console.error('Auth booking cancel error:', error);
    res.status(500).json({ success: false, message: 'Failed to cancel booking.' });
  }
});

// ==========================================
// 1. DESTINATIONS ENDPOINT
// ==========================================
// GET /api/destinations
app.get('/api/destinations', (req, res) => {
  res.json({
    success: true,
    count: DESTINATIONS.length,
    data: DESTINATIONS
  });
});

// ==========================================
// 2. LISTINGS ENDPOINT (WITH ADVANCED FILTERING)
// ==========================================
// GET /api/listings?category=hotel&destination=Goa&search=villa&checkIn=2026-12-10&checkOut=2026-12-14&page=1&limit=12
app.get('/api/listings', async (req, res) => {
  try {
    const { category, destination, search, priceFilter, sort, checkIn, checkOut, guests, page, limit } = req.query;

    const allListings = await getAllListings();
    let results = await enrichListingsWithLiveInventory(allListings, { checkIn, checkOut });

    // 1. Filter by category (hotel, tour, flight, car)
    if (category && category !== 'all') {
      results = results.filter(item => item.type === category);
    }

    // 2. Filter by destination
    if (destination) {
      results = results.filter(item =>
        item.location.toLowerCase().includes(destination.toLowerCase())
      );
    }

    // 3. Search query filter
    if (search) {
      const q = search.toLowerCase();
      results = results.filter(item =>
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q) ||
        item.amenities.some(a => a.toLowerCase().includes(q))
      );
    }

    // 4. Guest capacity filter (for hotels)
    if (guests && Number(guests) > 1) {
      const minGuests = Number(guests);
      results = results.filter(item => {
        if (item.type !== 'hotel' || !Array.isArray(item.rooms) || item.rooms.length === 0) return true;
        return item.rooms.some(r => (r.maxGuests || 2) >= minGuests && (r.availableRooms ?? 0) > 0);
      });
    }

    // 5. Budget / Price Range filter (in INR)
    if (priceFilter) {
      if (priceFilter === 'under10k') {
        results = results.filter(item => item.price < 10000);
      } else if (priceFilter === '10kto25k') {
        results = results.filter(item => item.price >= 10000 && item.price <= 25000);
      } else if (priceFilter === 'over25k') {
        results = results.filter(item => item.price > 25000);
      }
    }

    // 6. Sorting
    if (sort === 'price-low') {
      results.sort((a, b) => a.price - b.price);
    } else if (sort === 'price-high') {
      results.sort((a, b) => b.price - a.price);
    } else if (sort === 'rating') {
      results.sort((a, b) => b.rating - a.rating);
    } else {
      results.sort((a, b) => (b.featured ? 1 : -1));
    }

    const total = results.length;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = limit ? Math.max(1, Math.min(100, parseInt(limit, 10) || 12)) : total || 1;
    const totalPages = Math.max(1, Math.ceil(total / limitNum));
    const pagedData = limit
      ? results.slice((pageNum - 1) * limitNum, pageNum * limitNum)
      : results;

    res.json({
      success: true,
      count: pagedData.length,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages,
      data: pagedData
    });
  } catch (error) {
    if (error instanceof ApiError) {
      return res.status(error.status).json({ success: false, code: error.code, message: error.message });
    }
    console.error('Error loading listings:', error);
    res.status(500).json({ success: false, message: 'Failed to load listings.' });
  }
});

// GET /api/listings/:id
app.get('/api/listings/:id', async (req, res) => {
  try {
    const { checkIn, checkOut } = req.query;
    const allListings = await getAllListings();
    const item = allListings.find(l => l.id === req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Property or tour not found' });
    }
    const [enriched] = await enrichListingsWithLiveInventory([item], { checkIn, checkOut });
    res.json({ success: true, data: enriched || item });
  } catch (error) {
    if (error instanceof ApiError) {
      return res.status(error.status).json({ success: false, code: error.code, message: error.message });
    }
    console.error('Error fetching listing:', error);
    res.status(500).json({ success: false, message: 'Failed to load listing.' });
  }
});

// GET /api/inventory/:itemId (Live room inventory & active hold count, supports ?checkIn=&checkOut=)
app.get('/api/inventory/:itemId', async (req, res) => {
  try {
    const { checkIn, checkOut } = req.query;
    const allListings = await getAllListings();
    const item = allListings.find(l => l.id === req.params.itemId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Listing not found.' });
    }
    const live = await getLiveInventoryForItem(item.id, { checkIn, checkOut });
    if (!live) {
      return res.status(503).json({ success: false, code: 'DB_UNAVAILABLE', message: 'Live inventory temporarily unavailable.' });
    }
    const rooms = (item.rooms || []).map(rm => {
      const inv = live.byRoomId[rm.id];
      return inv ? { ...rm, availableRooms: inv.availableRooms, version: inv.version } : rm;
    });
    res.json({
      success: true,
      data: {
        itemId: item.id,
        rooms,
        activeHolds: live.activeHolds
      }
    });
  } catch (error) {
    if (error instanceof ApiError) {
      return res.status(error.status).json({ success: false, code: error.code, message: error.message });
    }
    console.error('Inventory lookup error:', error);
    res.status(500).json({ success: false, message: 'Failed to load live room inventory.' });
  }
});

// GET /api/itineraries
app.get('/api/itineraries', (req, res) => {
  res.json({
    success: true,
    count: TRAVEL_ITINERARIES.length,
    data: TRAVEL_ITINERARIES
  });
});

// ==========================================
// 2B. TEMPORARY 10-MINUTE ROOM HOLDS (ACID + OPTIMISTIC LOCKING)
// ==========================================
// POST /api/holds
app.post('/api/holds', async (req, res) => {
  try {
    const { itemId, roomId = '', holderSession = '', durationMs, checkInDate = null, checkOutDate = null } = req.body;
    if (!itemId) {
      return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', message: 'itemId is required.' });
    }
    const allListings = await getAllListings();
    const item = allListings.find(l => l.id === itemId);
    if (!item) {
      return res.status(404).json({ success: false, code: 'NOT_FOUND', message: 'Listing not found.' });
    }
    if (item.type !== 'hotel' || !Array.isArray(item.rooms) || item.rooms.length === 0) {
      return res.json({
        success: true,
        data: { holdRequired: false, holdDurationSeconds: Math.round(HOLD_DURATION_MS / 1000) }
      });
    }

    const targetRoomId = roomId || item.rooms[0].id;
    const hold = await acquireRoomHold({
      itemId: item.id,
      roomId: targetRoomId,
      holderSession,
      durationMs,
      checkInDate,
      checkOutDate
    });

    res.status(201).json({
      success: true,
      message: `Room locked for ${Math.ceil(hold.holdDurationSeconds / 60)} minutes while you complete checkout.`,
      data: hold
    });
  } catch (error) {
    if (error instanceof ApiError) {
      return res.status(error.status).json({
        success: false,
        code: error.code,
        message: error.message,
        details: error.details
      });
    }
    console.error('Error creating room hold:', error);
    res.status(500).json({ success: false, message: 'Failed to lock room availability.' });
  }
});

// GET /api/holds/:holdToken
app.get('/api/holds/:holdToken', async (req, res) => {
  try {
    const hold = await RoomHold.findOne({ holdToken: req.params.holdToken }).lean();
    if (!hold) {
      return res.status(404).json({ success: false, code: 'HOLD_NOT_FOUND', message: 'Hold not found.' });
    }
    const now = Date.now();
    const remainingSeconds = hold.status === 'HOLD'
      ? Math.max(0, Math.floor((new Date(hold.expiresAt).getTime() - now) / 1000))
      : 0;
    const effectiveStatus = hold.status === 'HOLD' && remainingSeconds === 0 ? 'EXPIRED' : hold.status;

    res.json({
      success: true,
      data: {
        holdToken: hold.holdToken,
        itemId: hold.itemId,
        roomId: hold.roomId,
        roomName: hold.roomName,
        status: effectiveStatus,
        expiresAt: hold.expiresAt,
        remainingSeconds
      }
    });
  } catch (error) {
    console.error('Hold lookup error:', error);
    res.status(500).json({ success: false, message: 'Failed to inspect hold.' });
  }
});

// DELETE /api/holds/:holdToken & POST /api/holds/:holdToken/release
async function handleReleaseHold(req, res) {
  try {
    const result = await releaseRoomHold(req.params.holdToken);
    res.json({ success: true, data: result });
  } catch (error) {
    if (error instanceof ApiError) {
      return res.status(error.status).json({ success: false, code: error.code, message: error.message });
    }
    console.error('Error releasing hold:', error);
    res.status(500).json({ success: false, message: 'Failed to release room hold.' });
  }
}
app.delete('/api/holds/:holdToken', handleReleaseHold);
app.post('/api/holds/:holdToken/release', handleReleaseHold);

// ==========================================
// 3. BOOKINGS CHECKOUT ENDPOINT (ACID TRANSACTION + OPTIMISTIC LOCK)
// ==========================================
// POST /api/bookings
app.post('/api/bookings', async (req, res) => {
  try {
    const {
      itemId,
      roomId = '',
      holdToken = '',
      checkInDate = null,
      checkOutDate = null,
      nights = 1,
      guestCount = 1,
      guestName,
      guestEmail,
      specialNotes = '',
      promoCode = ''
    } = req.body;

    if (!itemId || !guestName || !guestEmail) {
      return res.status(400).json({
        success: false,
        code: 'VALIDATION_ERROR',
        message: 'Item ID, guest name, and email are required.'
      });
    }

    const allListings = await getAllListings();
    const item = allListings.find(l => l.id === itemId);
    if (!item) {
      return res.status(404).json({ success: false, code: 'NOT_FOUND', message: 'Listing not found.' });
    }

    const result = await createAtomicBooking({
      item,
      roomId,
      holdToken,
      checkInDate,
      checkOutDate,
      nights,
      guestCount,
      guestName,
      guestEmail,
      specialNotes,
      promoCode
    });

    res.status(201).json({
      success: true,
      message: 'Booking confirmed successfully!',
      data: {
        ...result.booking.toObject(),
        remainingAvailable: result.remainingAvailable,
        inventoryVersion: result.version
      }
    });
  } catch (error) {
    if (error instanceof ApiError) {
      return res.status(error.status).json({
        success: false,
        code: error.code,
        message: error.message,
        details: error.details
      });
    }
    console.error('Error creating booking:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save booking. Please try again.'
    });
  }
});

// ==========================================
// 3B. RAZORPAY TEST PAYMENT INTEGRATION & WEBHOOK VERIFICATION (PENDING -> CONFIRMED)
// ==========================================
// POST /api/payments/create-order
app.post('/api/payments/create-order', async (req, res) => {
  try {
    const {
      itemId,
      roomId = '',
      holdToken = '',
      checkInDate = null,
      checkOutDate = null,
      nights = 1,
      guestCount = 1,
      guestName,
      guestEmail,
      specialNotes = '',
      promoCode = ''
    } = req.body;

    if (!itemId || !guestName || !guestEmail) {
      return res.status(400).json({
        success: false,
        code: 'VALIDATION_ERROR',
        message: 'Item ID, guest name, and email are required.'
      });
    }

    const allListings = await getAllListings();
    const item = allListings.find(l => l.id === itemId);
    if (!item) {
      return res.status(404).json({ success: false, code: 'NOT_FOUND', message: 'Listing not found.' });
    }

    // Create PENDING booking atomically (consuming 10-min hold or locking inventory)
    const result = await createAtomicBooking({
      item,
      roomId,
      holdToken,
      checkInDate,
      checkOutDate,
      nights,
      guestCount,
      guestName,
      guestEmail,
      specialNotes,
      promoCode,
      initialStatus: 'PENDING'
    });

    const order = await createPaymentOrder({
      amountInr: result.booking.grandTotal,
      receipt: result.booking.refCode,
      notes: {
        bookingRef: result.booking.refCode,
        itemId: item.id,
        roomId: result.roomId || ''
      }
    });

    result.booking.paymentOrderId = order.orderId;
    await result.booking.save();

    res.status(201).json({
      success: true,
      message: 'Payment order initialized (booking PENDING until payment verification).',
      data: {
        booking: {
          ...result.booking.toObject(),
          remainingAvailable: result.remainingAvailable
        },
        order
      }
    });
  } catch (error) {
    if (error instanceof ApiError) {
      return res.status(error.status).json({
        success: false,
        code: error.code,
        message: error.message,
        details: error.details
      });
    }
    console.error('Error creating payment order:', error);
    res.status(500).json({ success: false, message: 'Failed to create payment order.' });
  }
});

// POST /api/payments/verify (Verify Razorpay Checkout HMAC signature -> PENDING -> CONFIRMED)
app.post('/api/payments/verify', async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        code: 'VALIDATION_ERROR',
        message: 'razorpay_order_id, razorpay_payment_id, and razorpay_signature are required.'
      });
    }

    const valid = verifyPaymentSignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature
    });

    if (!valid) {
      return res.status(400).json({
        success: false,
        code: 'INVALID_PAYMENT_SIGNATURE',
        message: 'Payment signature verification failed.'
      });
    }

    const updated = await finalizeBookingPayment({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
      success: true
    });

    res.json({
      success: true,
      message: 'Payment verified! Booking status updated: PENDING -> CONFIRMED.',
      data: updated
    });
  } catch (error) {
    if (error instanceof ApiError) {
      return res.status(error.status).json({ success: false, code: error.code, message: error.message });
    }
    console.error('Payment verify error:', error);
    res.status(500).json({ success: false, message: 'Payment verification failed.' });
  }
});

// POST /api/payments/simulate-complete (Sandbox test mode only when real Razorpay keys are unset)
app.post('/api/payments/simulate-complete', async (req, res) => {
  try {
    const cfg = getRazorpayConfig();
    if (cfg.hasLiveTestKeys) {
      return res.status(403).json({
        success: false,
        code: 'SIMULATION_DISABLED',
        message: 'Simulated payment completion is disabled when live Razorpay test keys are active.'
      });
    }
    const { orderId, outcome = 'success' } = req.body;
    if (!orderId) {
      return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', message: 'orderId is required.' });
    }

    if (outcome === 'fail') {
      const failed = await finalizeBookingPayment({ orderId, success: false });
      return res.status(402).json({
        success: false,
        code: 'PAYMENT_FAILED',
        message: 'Test payment declined (status updated to FAILED and room lock released).',
        data: failed
      });
    }

    const paymentId = `pay_test_${crypto.randomBytes(6).toString('hex')}`;
    const signature = signSimulatedTestPayment({ orderId, paymentId });
    const verified = verifyPaymentSignature({ orderId, paymentId, signature });
    if (!verified) {
      return res.status(500).json({ success: false, message: 'Internal test signature mismatch.' });
    }

    const confirmed = await finalizeBookingPayment({
      orderId,
      paymentId,
      signature,
      success: true
    });

    res.json({
      success: true,
      message: 'Test payment verified via HMAC-SHA256! Booking status updated: PENDING -> CONFIRMED.',
      data: confirmed
    });
  } catch (error) {
    if (error instanceof ApiError) {
      return res.status(error.status).json({ success: false, code: error.code, message: error.message });
    }
    console.error('Simulated payment error:', error);
    res.status(500).json({ success: false, message: 'Failed to process test payment.' });
  }
});

// POST /api/payments/webhook (Razorpay Webhook with X-Razorpay-Signature HMAC-SHA256 verification)
app.post('/api/payments/webhook', async (req, res) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const rawBody = req.rawBody || JSON.stringify(req.body);

    if (!verifyWebhookSignature(rawBody, signature)) {
      return res.status(401).json({
        success: false,
        code: 'INVALID_WEBHOOK_SIGNATURE',
        message: 'Invalid Razorpay webhook signature.'
      });
    }

    const event = req.body?.event || '';
    const paymentEntity = req.body?.payload?.payment?.entity || {};
    const orderId = paymentEntity.order_id || req.body?.payload?.order?.entity?.id || '';
    const paymentId = paymentEntity.id || '';

    if (orderId && (event === 'payment.captured' || event === 'order.paid')) {
      const updated = await finalizeBookingPayment({
        orderId,
        paymentId,
        signature: String(signature),
        success: true
      });
      return res.json({ success: true, event, status: updated.status });
    }

    if (orderId && event === 'payment.failed') {
      const updated = await finalizeBookingPayment({ orderId, success: false });
      return res.json({ success: true, event, status: updated.status });
    }

    if (event === 'refund.processed' || event === 'refund.failed') {
      const refundEntity = req.body?.payload?.refund?.entity || {};
      const updated = await applyRefundWebhook({
        paymentId: refundEntity.payment_id || paymentId,
        refundId: refundEntity.id || '',
        success: event === 'refund.processed'
      });
      return res.json({ success: true, event, status: updated?.status || 'NOT_FOUND' });
    }

    res.json({ success: true, event, ignored: true });
  } catch (error) {
    if (error instanceof ApiError) {
      return res.status(error.status).json({ success: false, code: error.code, message: error.message });
    }
    console.error('Webhook processing error:', error);
    res.status(500).json({ success: false, message: 'Webhook handler error.' });
  }
});

// ==========================================
// 3C. ADMIN DASHBOARD & INVENTORY MANAGEMENT
// ==========================================
// GET /api/admin/overview
app.get('/api/admin/overview', requireAdmin, async (req, res) => {
  try {
    await ensureInventorySeeded();
    const [allListings, recentBookings, activeHolds, totalRooms] = await Promise.all([
      getAllListings(),
      Booking.find({}).sort({ createdAt: -1 }).limit(30).lean(),
      RoomHold.countDocuments({ status: 'HOLD', expiresAt: { $gt: new Date() } }),
      RoomInventory.countDocuments({})
    ]);

    const hotels = allListings.filter(i => i.type === 'hotel');
    const [bookingsCount, cancelledCount, refundedAgg] = await Promise.all([
      Booking.countDocuments({}),
      Booking.countDocuments({ status: 'CANCELLED' }),
      Booking.aggregate([
        { $match: { status: 'CANCELLED', refundAmount: { $gt: 0 } } },
        { $group: { _id: null, total: { $sum: '$refundAmount' } } }
      ])
    ]);
    res.json({
      success: true,
      data: {
        stats: {
          hotelsCount: hotels.length,
          roomsCount: totalRooms,
          bookingsCount,
          cancelledCount,
          refundedTotalInr: refundedAgg[0]?.total || 0,
          activeHolds
        },
        hotels: hotels.map(h => ({
          id: h.id,
          title: h.title,
          location: h.location,
          category: h.category,
          price: h.price,
          roomsCount: h.rooms?.length || 0
        })),
        recentBookings
      }
    });
  } catch (error) {
    console.error('Admin overview error:', error);
    res.status(500).json({ success: false, message: 'Failed to load admin overview.' });
  }
});

// POST /api/admin/hotels
app.post('/api/admin/hotels', requireAdmin, async (req, res) => {
  try {
    const { title, location, tagline, price } = req.body;
    if (!title || !location || !tagline || !price) {
      return res.status(400).json({
        success: false,
        code: 'VALIDATION_ERROR',
        message: 'Title, location, tagline, and base nightly price are required.'
      });
    }
    const created = await createAdminHotel(req.body);
    res.status(201).json({
      success: true,
      message: `Added hotel "${created.title}" with live room inventory!`,
      data: created
    });
  } catch (error) {
    if (error instanceof ApiError) {
      return res.status(error.status).json({ success: false, code: error.code, message: error.message });
    }
    console.error('Admin add hotel error:', error);
    res.status(500).json({ success: false, message: 'Failed to add hotel.' });
  }
});

// POST /api/admin/hotels/:itemId/rooms
app.post('/api/admin/hotels/:itemId/rooms', requireAdmin, async (req, res) => {
  try {
    const { name, price } = req.body;
    if (!name || !price) {
      return res.status(400).json({
        success: false,
        code: 'VALIDATION_ERROR',
        message: 'Room name and nightly price are required.'
      });
    }
    const room = await addRoomToHotel(req.params.itemId, req.body);
    res.status(201).json({
      success: true,
      message: `Added room category "${room.name}"!`,
      data: room
    });
  } catch (error) {
    if (error instanceof ApiError) {
      return res.status(error.status).json({ success: false, code: error.code, message: error.message });
    }
    console.error('Admin add room error:', error);
    res.status(500).json({ success: false, message: 'Failed to add room.' });
  }
});

// POST /api/admin/bookings/:refCode/cancel (Admin cancels & issues refund)
app.post('/api/admin/bookings/:refCode/cancel', requireAdmin, async (req, res) => {
  try {
    const result = await cancelBookingWithRefund({
      refCode: req.params.refCode,
      isAdmin: true,
      reason: req.body?.reason || 'Cancelled via Admin Dashboard'
    });
    res.json({
      success: true,
      message: result.booking.refundAmount > 0
        ? `Cancelled ${result.booking.refCode} & refunded ₹${result.booking.refundAmount.toLocaleString('en-IN')} (${result.booking.refundId}).`
        : `Cancelled ${result.booking.refCode} and restored room inventory.`,
      data: result
    });
  } catch (error) {
    if (error instanceof ApiError) {
      return res.status(error.status).json({ success: false, code: error.code, message: error.message });
    }
    console.error('Admin cancel booking error:', error);
    res.status(500).json({ success: false, message: 'Failed to cancel booking.' });
  }
});

// GET /api/bookings/:refCode/cancellation-quote
app.get('/api/bookings/:refCode/cancellation-quote', async (req, res) => {
  try {
    const booking = await Booking.findOne({ refCode: req.params.refCode.trim().toUpperCase() }).lean();
    if (!booking) {
      return res.status(404).json({ success: false, code: 'BOOKING_NOT_FOUND', message: 'Booking reference not found.' });
    }
    const policy = calculateRefundPolicy(booking);
    res.json({
      success: true,
      data: {
        refCode: booking.refCode,
        status: booking.status,
        paymentStatus: booking.paymentStatus,
        grandTotal: booking.grandTotal,
        ...policy
      }
    });
  } catch (error) {
    console.error('Cancellation quote error:', error);
    res.status(500).json({ success: false, message: 'Failed to calculate cancellation refund.' });
  }
});

// POST /api/bookings/:refCode/cancel (Cancel via JWT or matching booking email)
app.post('/api/bookings/:refCode/cancel', async (req, res) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
    let requesterEmail = (req.body?.email || '').trim().toLowerCase();

    if (token) {
      const { valid, expired, decoded } = inspectAuthToken(token);
      if (expired) {
        return res.status(401).json({ success: false, code: 'SESSION_EXPIRED', message: 'Your session has expired. Please log in again.' });
      }
      if (!valid || !decoded?.email) {
        return res.status(401).json({ success: false, code: 'AUTH_INVALID', message: 'Invalid session token.' });
      }
      requesterEmail = decoded.email.toLowerCase();
    } else if (!requesterEmail) {
      return res.status(400).json({
        success: false,
        code: 'EMAIL_REQUIRED',
        message: 'Please log in or provide the guest email used for this booking.'
      });
    }

    const result = await cancelBookingWithRefund({
      refCode: req.params.refCode,
      requesterEmail,
      isAdmin: false,
      reason: req.body?.reason || 'Cancelled by guest'
    });
    res.json({
      success: true,
      message: result.booking.refundAmount > 0
        ? `Booking cancelled & refund of ₹${result.booking.refundAmount.toLocaleString('en-IN')} initiated (${result.booking.refundId}).`
        : 'Booking cancelled and room availability restored.',
      data: result
    });
  } catch (error) {
    if (error instanceof ApiError) {
      return res.status(error.status).json({ success: false, code: error.code, message: error.message });
    }
    console.error('Booking cancel error:', error);
    res.status(500).json({ success: false, message: 'Failed to cancel booking.' });
  }
});

// GET /api/bookings/:refCode (Check booking status)
app.get('/api/bookings/:refCode', async (req, res) => {
  try {
    const booking = await Booking.findOne({ refCode: req.params.refCode });
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking reference not found.' });
    }
    res.json({ success: true, data: booking });
  } catch (error) {
    console.error('Error fetching booking:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve booking.'
    });
  }
});

// ==========================================
// 4. NEWSLETTER & EXTRA ENDPOINTS
// ==========================================
// POST /api/newsletter
app.post('/api/newsletter', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !email.includes('@')) {
      return res.status(400).json({ success: false, message: 'Valid email address is required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    await Subscriber.updateOne(
      { email: normalizedEmail },
      { $setOnInsert: { email: normalizedEmail } },
      { upsert: true }
    );

    res.json({
      success: true,
      message: 'Thank you for subscribing! Welcome to TripSync India Club.'
    });
  } catch (error) {
    console.error('Error subscribing to newsletter:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to subscribe. Please try again.'
    });
  }
});

// GET /api/testimonials
app.get('/api/testimonials', (req, res) => {
  res.json({ success: true, data: TESTIMONIALS });
});

// GET /api/faqs
app.get('/api/faqs', (req, res) => {
  res.json({ success: true, data: FAQS });
});

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'TripSync India Backend API is operational',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 TripSync India Backend API server running on port ${PORT}`);
  console.log(`👉 Health check: http://localhost:${PORT}/api/health`);
});