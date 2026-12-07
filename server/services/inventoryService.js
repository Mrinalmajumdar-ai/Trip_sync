import crypto from 'node:crypto';
import mongoose from 'mongoose';
import RoomInventory from '../models/roomInventory.js';
import RoomHold from '../models/roomHold.js';
import Booking from '../models/booking.js';
import Hotel from '../models/hotel.js';
import { TRAVEL_LISTINGS } from '../../src/data/travelData.js';
import { calculateRefundPolicy, issuePaymentRefund } from './paymentService.js';

export const HOLD_DURATION_MS = 10 * 60 * 1000; // 10 minutes
const MAX_LOCK_RETRIES = 5;

export class ApiError extends Error {
  constructor(status, code, message, details = null) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

class RetryableLockConflictError extends Error {
  constructor(message = 'Optimistic lock version conflict, retrying transaction.') {
    super(message);
    this.isRetryableLockConflict = true;
  }
}

let seedPromise = null;

/**
 * Parses checkIn / checkOut strings (YYYY-MM-DD) into UTC midnight Dates and nights count.
 * Returns null if neither date is provided; throws 400 INVALID_DATES if invalid.
 */
export function parseDateRange(checkInRaw, checkOutRaw) {
  if (!checkInRaw && !checkOutRaw) return null;
  if (!checkInRaw || !checkOutRaw) {
    throw new ApiError(400, 'INVALID_DATES', 'Both check-in and check-out dates are required.');
  }
  const checkInDate = new Date(`${String(checkInRaw).slice(0, 10)}T00:00:00.000Z`);
  const checkOutDate = new Date(`${String(checkOutRaw).slice(0, 10)}T00:00:00.000Z`);
  if (Number.isNaN(checkInDate.getTime()) || Number.isNaN(checkOutDate.getTime())) {
    throw new ApiError(400, 'INVALID_DATES', 'Invalid check-in or check-out date format (expected YYYY-MM-DD).');
  }
  const diffDays = Math.round((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 1) {
    throw new ApiError(400, 'INVALID_DATES', 'Check-out date must be at least 1 day after check-in date.');
  }
  return { checkInDate, checkOutDate, nights: diffDays };
}

/**
 * Merges static TRAVEL_LISTINGS with admin-created Hotel / Room records in MongoDB Atlas.
 */
export async function getAllListings() {
  const baseMap = new Map(TRAVEL_LISTINGS.map((item) => [item.id, { ...item, rooms: item.rooms ? [...item.rooms] : undefined }]));
  if (mongoose.connection.readyState !== 1) {
    return Array.from(baseMap.values());
  }

  const dbHotels = await Hotel.find({}).lean();
  for (const h of dbHotels) {
    const existing = baseMap.get(h.id);
    if (!existing) {
      baseMap.set(h.id, h);
    } else {
      const mergedRooms = [...(existing.rooms || [])];
      const seenRoomIds = new Set(mergedRooms.map((r) => r.id));
      for (const rm of h.rooms || []) {
        if (!seenRoomIds.has(rm.id)) {
          mergedRooms.push(rm);
          seenRoomIds.add(rm.id);
        }
      }
      baseMap.set(h.id, { ...existing, ...h, rooms: mergedRooms });
    }
  }
  return Array.from(baseMap.values());
}

/**
 * Idempotently seeds every hotel room from TRAVEL_LISTINGS + Hotel collection into RoomInventory.
 */
export async function ensureInventorySeeded() {
  if (mongoose.connection.readyState !== 1) return;
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    const listings = await getAllListings();
    const ops = [];
    for (const item of listings) {
      if (item.type !== 'hotel' || !Array.isArray(item.rooms)) continue;
      for (const room of item.rooms) {
        ops.push({
          updateOne: {
            filter: { roomId: room.id },
            update: {
              $setOnInsert: {
                itemId: item.id,
                roomId: room.id,
                roomName: room.name,
                price: room.price,
                totalRooms: room.availableRooms,
                availableRooms: room.availableRooms,
                version: 0
              }
            },
            upsert: true
          }
        });
      }
    }
    if (ops.length > 0) {
      await RoomInventory.bulkWrite(ops, { ordered: false });
    }
  })().catch((err) => {
    seedPromise = null;
    throw err;
  });

  return seedPromise;
}

function isTransientMongoError(err) {
  if (!err) return false;
  if (err.isRetryableLockConflict) return true;
  if (err.code === 112) return true;
  if (typeof err.hasErrorLabel === 'function') {
    return err.hasErrorLabel('TransientTransactionError') || err.hasErrorLabel('UnknownTransactionCommitResult');
  }
  return Array.isArray(err.errorLabels) && err.errorLabels.includes('TransientTransactionError');
}

/**
 * Executes fn(session) inside a MongoDB ACID transaction with optimistic-lock retry handling.
 */
export async function withAcidTransaction(fn) {
  if (mongoose.connection.readyState !== 1) {
    throw new ApiError(503, 'DB_UNAVAILABLE', 'Database connection is currently unavailable. Please try again.');
  }
  await ensureInventorySeeded();

  let lastError;
  for (let attempt = 1; attempt <= MAX_LOCK_RETRIES; attempt += 1) {
    const session = await mongoose.startSession();
    try {
      let result;
      await session.withTransaction(async () => {
        result = await fn(session);
      }, {
        readConcern: { level: 'snapshot' },
        writeConcern: { w: 'majority' }
      });
      return result;
    } catch (err) {
      lastError = err;
      if (isTransientMongoError(err) && attempt < MAX_LOCK_RETRIES) {
        const jitterMs = 15 + Math.floor(Math.random() * 35);
        await new Promise((r) => setTimeout(r, jitterMs));
        continue;
      }
      throw err;
    } finally {
      await session.endSession();
    }
  }
  throw lastError;
}

/**
 * Atomically transitions expired HOLDs -> EXPIRED and restores room inventory in committed ACID txns.
 */
export async function reclaimExpiredHolds({ itemId = null, roomId = null } = {}) {
  if (mongoose.connection.readyState !== 1) return 0;
  const now = new Date();
  const query = { status: 'HOLD', expiresAt: { $lte: now } };
  if (itemId) query.itemId = itemId;
  if (roomId) query.roomId = roomId;

  const expiredHolds = await RoomHold.find(query).select('_id').lean();
  let reclaimedCount = 0;

  for (const h of expiredHolds) {
    const reclaimed = await withAcidTransaction(async (session) => {
      const claimed = await RoomHold.findOneAndUpdate(
        { _id: h._id, status: 'HOLD', expiresAt: { $lte: now } },
        { $set: { status: 'EXPIRED' } },
        { returnDocument: 'before', session }
      );
      if (!claimed) return false;

      // Only undated holds decremented availableRooms directly; dated holds only bumped version
      const updateOp = claimed.checkInDate
        ? { $inc: { version: 1 } }
        : { $inc: { availableRooms: claimed.quantity, version: 1 } };

      await RoomInventory.updateOne({ roomId: claimed.roomId }, updateOp, { session });
      return true;
    });
    if (reclaimed) reclaimedCount += 1;
  }
  return reclaimedCount;
}

/**
 * Counts overlapping bookings + active holds for given roomIds & [checkInDate, checkOutDate).
 */
async function getOverlappingUsageByRoom({ roomIds = null, checkInDate, checkOutDate }, session = null) {
  const now = new Date();
  const bookingFilter = {
    status: { $in: ['PENDING', 'CONFIRMED'] },
    roomId: roomIds ? { $in: roomIds } : { $ne: '' },
    checkInDate: { $lt: checkOutDate },
    checkOutDate: { $gt: checkInDate }
  };
  const holdFilter = {
    status: 'HOLD',
    expiresAt: { $gt: now },
    roomId: roomIds ? { $in: roomIds } : { $ne: '' },
    $or: [
      { checkInDate: null },
      { checkInDate: { $lt: checkOutDate }, checkOutDate: { $gt: checkInDate } }
    ]
  };

  const bQuery = Booking.aggregate([
    { $match: bookingFilter },
    { $group: { _id: '$roomId', count: { $sum: 1 } } }
  ]);
  const hQuery = RoomHold.aggregate([
    { $match: holdFilter },
    { $group: { _id: '$roomId', count: { $sum: '$quantity' } } }
  ]);
  if (session) {
    bQuery.session(session);
    hQuery.session(session);
  }

  const [bAgg, hAgg] = await Promise.all([bQuery, hQuery]);
  const counts = new Map();
  for (const row of bAgg) counts.set(row._id, (counts.get(row._id) || 0) + row.count);
  for (const row of hAgg) counts.set(row._id, (counts.get(row._id) || 0) + row.count);
  return counts;
}

/**
 * Acquires optimistic lock on RoomInventory inside an ACID transaction.
 * Supports both date-overlap capacity checking and direct availableRooms decrement.
 */
async function claimRoomSlotWithOptimisticLock({ itemId, roomId, quantity = 1, dateRange = null }, session) {
  const inv = await RoomInventory.findOne({ itemId, roomId }).session(session);
  if (!inv) {
    throw new ApiError(404, 'ROOM_NOT_FOUND', 'Selected room category was not found.');
  }

  if (dateRange) {
    const usageMap = await getOverlappingUsageByRoom(
      { roomIds: [roomId], checkInDate: dateRange.checkInDate, checkOutDate: dateRange.checkOutDate },
      session
    );
    const usedForDates = usageMap.get(roomId) || 0;
    const undatedUsed = Math.max(0, inv.totalRooms - inv.availableRooms);
    const remainingForDates = Math.max(0, inv.totalRooms - Math.max(usedForDates, undatedUsed));

    if (remainingForDates < quantity) {
      throw new ApiError(
        409,
        'ROOM_SOLD_OUT',
        `${inv.roomName} is booked or held for your selected dates. Please choose different dates or another room.`,
        { roomId, roomName: inv.roomName, availableRooms: remainingForDates }
      );
    }

    const lockedInv = await RoomInventory.findOneAndUpdate(
      { _id: inv._id, version: inv.version },
      { $inc: { version: 1 } },
      { returnDocument: 'after', session }
    );
    if (!lockedInv) {
      throw new RetryableLockConflictError('Concurrent date-overlap booking detected; retrying optimistic lock.');
    }
    return { updatedInv: lockedInv, remainingAvailable: remainingForDates - quantity };
  }

  if (inv.availableRooms < quantity) {
    throw new ApiError(
      409,
      'ROOM_SOLD_OUT',
      `${inv.roomName} is currently sold out or held by another traveler. Please select another room.`,
      { roomId, roomName: inv.roomName, availableRooms: inv.availableRooms }
    );
  }

  const updated = await RoomInventory.findOneAndUpdate(
    {
      _id: inv._id,
      version: inv.version,
      availableRooms: { $gte: quantity }
    },
    {
      $inc: { availableRooms: -quantity, version: 1 }
    },
    { returnDocument: 'after', session }
  );

  if (!updated) {
    throw new RetryableLockConflictError('Concurrent room update detected; retrying optimistic lock.');
  }
  return { updatedInv: updated, remainingAvailable: updated.availableRooms };
}

/**
 * Acquires a temporary 10-minute room hold inside an ACID transaction.
 */
export async function acquireRoomHold({
  itemId,
  roomId,
  holderSession = '',
  durationMs = HOLD_DURATION_MS,
  checkInDate = null,
  checkOutDate = null
}) {
  const safeDuration = Math.max(1000, Math.min(Number(durationMs) || HOLD_DURATION_MS, HOLD_DURATION_MS));
  const dateRange = parseDateRange(checkInDate, checkOutDate);
  await ensureInventorySeeded();
  await reclaimExpiredHolds({ itemId, roomId });

  return withAcidTransaction(async (session) => {
    const { updatedInv, remainingAvailable } = await claimRoomSlotWithOptimisticLock(
      { itemId, roomId, quantity: 1, dateRange },
      session
    );
    const holdToken = `HOLD-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
    const expiresAt = new Date(Date.now() + safeDuration);

    const [createdHold] = await RoomHold.create([{
      holdToken,
      itemId,
      roomId,
      roomName: updatedInv.roomName,
      quantity: 1,
      checkInDate: dateRange?.checkInDate || null,
      checkOutDate: dateRange?.checkOutDate || null,
      holderSession,
      status: 'HOLD',
      expiresAt
    }], { session });

    return {
      holdToken: createdHold.holdToken,
      itemId: createdHold.itemId,
      roomId: createdHold.roomId,
      roomName: createdHold.roomName,
      status: createdHold.status,
      checkInDate: createdHold.checkInDate,
      checkOutDate: createdHold.checkOutDate,
      expiresAt: createdHold.expiresAt.toISOString(),
      holdDurationSeconds: Math.round(safeDuration / 1000),
      remainingAvailable,
      version: updatedInv.version
    };
  });
}

/**
 * Releases an active HOLD inside an ACID transaction and restores room count.
 */
export async function releaseRoomHold(holdToken) {
  if (!holdToken) {
    throw new ApiError(400, 'HOLD_TOKEN_REQUIRED', 'Hold token is required.');
  }

  return withAcidTransaction(async (session) => {
    const released = await RoomHold.findOneAndUpdate(
      { holdToken, status: 'HOLD' },
      { $set: { status: 'RELEASED' } },
      { returnDocument: 'after', session }
    );

    if (!released) {
      const existing = await RoomHold.findOne({ holdToken }).session(session).lean();
      return {
        released: false,
        status: existing?.status || 'NOT_FOUND',
        roomId: existing?.roomId || ''
      };
    }

    const updateOp = released.checkInDate
      ? { $inc: { version: 1 } }
      : { $inc: { availableRooms: released.quantity, version: 1 } };

    const updatedInv = await RoomInventory.findOneAndUpdate(
      { roomId: released.roomId },
      updateOp,
      { returnDocument: 'after', session }
    );

    return {
      released: true,
      status: 'RELEASED',
      roomId: released.roomId,
      remainingAvailable: updatedInv?.availableRooms ?? null,
      version: updatedInv?.version ?? null
    };
  });
}

/**
 * Gets live room availability for one hotel (optionally filtered by overlapping dates).
 */
export async function getLiveInventoryForItem(itemId, { checkIn = null, checkOut = null } = {}) {
  if (mongoose.connection.readyState !== 1) return null;
  const dateRange = parseDateRange(checkIn, checkOut);
  await ensureInventorySeeded();
  await reclaimExpiredHolds({ itemId });

  const [inventories, activeHolds] = await Promise.all([
    RoomInventory.find({ itemId }).lean(),
    RoomHold.countDocuments({ itemId, status: 'HOLD', expiresAt: { $gt: new Date() } })
  ]);

  let usageMap = null;
  if (dateRange) {
    usageMap = await getOverlappingUsageByRoom({
      roomIds: inventories.map((i) => i.roomId),
      checkInDate: dateRange.checkInDate,
      checkOutDate: dateRange.checkOutDate
    });
  }

  const byRoomId = {};
  for (const inv of inventories) {
    const undatedUsed = Math.max(0, inv.totalRooms - inv.availableRooms);
    const availableForQuery = dateRange
      ? Math.max(0, inv.totalRooms - Math.max(usageMap.get(inv.roomId) || 0, undatedUsed))
      : inv.availableRooms;

    byRoomId[inv.roomId] = {
      roomId: inv.roomId,
      roomName: inv.roomName,
      price: inv.price,
      totalRooms: inv.totalRooms,
      availableRooms: availableForQuery,
      version: inv.version
    };
  }
  return { byRoomId, activeHolds };
}

/**
 * Merges live RoomInventory + optional date-overlap exclusion across all listings.
 */
export async function enrichListingsWithLiveInventory(listings, { checkIn = null, checkOut = null } = {}) {
  if (mongoose.connection.readyState !== 1) return listings;
  const dateRange = parseDateRange(checkIn, checkOut);
  await ensureInventorySeeded();
  await reclaimExpiredHolds();

  const allInv = await RoomInventory.find({}).lean();
  const invMap = new Map(allInv.map((inv) => [inv.roomId, inv]));
  const usageMap = dateRange
    ? await getOverlappingUsageByRoom({ checkInDate: dateRange.checkInDate, checkOutDate: dateRange.checkOutDate })
    : null;

  const enriched = listings.map((item) => {
    if (item.type !== 'hotel' || !Array.isArray(item.rooms)) return item;
    const rooms = item.rooms.map((rm) => {
      const live = invMap.get(rm.id);
      if (!live) return rm;
      const undatedUsed = Math.max(0, live.totalRooms - live.availableRooms);
      const avail = dateRange
        ? Math.max(0, live.totalRooms - Math.max(usageMap.get(rm.id) || 0, undatedUsed))
        : live.availableRooms;
      return { ...rm, availableRooms: avail, version: live.version };
    });
    return { ...item, rooms };
  });

  if (dateRange) {
    return enriched.filter((item) => {
      if (item.type !== 'hotel' || !Array.isArray(item.rooms) || item.rooms.length === 0) return true;
      return item.rooms.some((r) => (r.availableRooms ?? 0) > 0);
    });
  }
  return enriched;
}

/**
 * Creates a booking atomically inside an ACID transaction.
 * Supports PENDING (awaiting Razorpay payment verification) or CONFIRMED initial status.
 */
export async function createAtomicBooking({
  item,
  roomId = '',
  holdToken = '',
  checkInDate = null,
  checkOutDate = null,
  nights = 1,
  guestCount = 1,
  guestName,
  guestEmail,
  specialNotes = '',
  promoCode = '',
  initialStatus = 'CONFIRMED',
  paymentOrderId = ''
}) {
  const isHotel = item.type === 'hotel' && Array.isArray(item.rooms) && item.rooms.length > 0;
  const targetRoomId = isHotel ? (roomId || item.rooms[0].id) : '';
  const dateRange = parseDateRange(checkInDate, checkOutDate);
  const resolvedNights = dateRange ? dateRange.nights : Math.max(1, Number(nights) || 1);

  if (isHotel) {
    await ensureInventorySeeded();
    await reclaimExpiredHolds({ itemId: item.id, roomId: targetRoomId });
  }

  return withAcidTransaction(async (session) => {
    let resolvedRoomName = '';
    let effectiveUnitPrice = item.price;
    let remainingAvailable = null;
    let inventoryVersion = null;
    let consumedHoldToken = '';

    const refCode = `TS-IN-${crypto.randomInt(100000, 999999)}`;

    if (isHotel) {
      if (holdToken) {
        const now = new Date();
        const claimedHold = await RoomHold.findOneAndUpdate(
          {
            holdToken,
            itemId: item.id,
            roomId: targetRoomId,
            status: 'HOLD',
            expiresAt: { $gt: now }
          },
          {
            $set: { status: 'CONFIRMED', bookingRef: refCode }
          },
          { returnDocument: 'after', session }
        );

        if (!claimedHold) {
          const existingHold = await RoomHold.findOne({ holdToken }).session(session).lean();
          if (existingHold && (existingHold.status === 'EXPIRED' || existingHold.expiresAt <= now)) {
            throw new ApiError(
              409,
              'HOLD_EXPIRED',
              'Your 10-minute room hold expired during checkout. Please lock the room again to confirm.',
              { roomId: targetRoomId }
            );
          }
          if (existingHold && existingHold.status === 'CONFIRMED') {
            throw new ApiError(409, 'HOLD_ALREADY_USED', 'This reservation hold has already been confirmed.');
          }
          throw new ApiError(
            409,
            'HOLD_INVALID',
            'Your room hold is no longer active. Please re-select your room to check live availability.'
          );
        }

        const inv = await RoomInventory.findOne({ itemId: item.id, roomId: targetRoomId }).session(session).lean();
        resolvedRoomName = claimedHold.roomName;
        effectiveUnitPrice = inv?.price ?? item.rooms.find((r) => r.id === targetRoomId)?.price ?? item.price;
        remainingAvailable = inv?.availableRooms ?? null;
        inventoryVersion = inv?.version ?? null;
        consumedHoldToken = claimedHold.holdToken;
      } else {
        const { updatedInv, remainingAvailable: rem } = await claimRoomSlotWithOptimisticLock(
          { itemId: item.id, roomId: targetRoomId, quantity: 1, dateRange },
          session
        );
        resolvedRoomName = updatedInv.roomName;
        effectiveUnitPrice = updatedInv.price;
        remainingAvailable = rem;
        inventoryVersion = updatedInv.version;
      }
    }

    const baseSubtotal = item.type === 'tour'
      ? effectiveUnitPrice * guestCount
      : effectiveUnitPrice * resolvedNights;

    let discountPercent = 0;
    if (promoCode && (promoCode.trim().toUpperCase() === 'EXPLORE20' || promoCode.trim().toUpperCase() === 'INDIA20')) {
      discountPercent = 20;
    }

    const discountAmount = Math.round(baseSubtotal * (discountPercent / 100));
    const taxesAndFees = Math.round(baseSubtotal * 0.12);
    const grandTotal = baseSubtotal - discountAmount + taxesAndFees;

    const [savedBooking] = await Booking.create([{
      refCode,
      itemId: item.id,
      itemTitle: item.title,
      roomId: targetRoomId,
      roomName: resolvedRoomName,
      holdToken: consumedHoldToken,
      location: item.location,
      checkInDate: dateRange?.checkInDate || null,
      checkOutDate: dateRange?.checkOutDate || null,
      nights: resolvedNights,
      guestCount,
      guestName: guestName.trim(),
      guestEmail: guestEmail.trim().toLowerCase(),
      specialNotes,
      promoCodeApplied: discountPercent > 0 ? promoCode.trim().toUpperCase() : null,
      baseSubtotal,
      discountAmount,
      taxesAndFees,
      grandTotal,
      currency: 'INR',
      currencySymbol: '₹',
      status: initialStatus,
      paymentProvider: 'razorpay',
      paymentStatus: initialStatus === 'CONFIRMED' ? 'PAID' : 'PENDING',
      paymentOrderId
    }], { session });

    return {
      booking: savedBooking,
      roomId: targetRoomId,
      roomName: resolvedRoomName,
      remainingAvailable,
      version: inventoryVersion
    };
  });
}

/**
 * Transitions a PENDING booking to CONFIRMED (or FAILED + restores inventory) inside an ACID transaction.
 */
export async function finalizeBookingPayment({ orderId, paymentId = '', signature = '', success = true }) {
  return withAcidTransaction(async (session) => {
    const existing = await Booking.findOne({ paymentOrderId: orderId }).session(session);
    if (!existing) {
      throw new ApiError(404, 'BOOKING_NOT_FOUND', 'No booking found for this payment order.');
    }
    if (existing.status === 'CONFIRMED' && success) {
      return existing;
    }

    if (success) {
      existing.status = 'CONFIRMED';
      existing.paymentStatus = 'PAID';
      existing.paymentId = paymentId;
      existing.paymentSignature = signature;
      await existing.save({ session });
      return existing;
    }

    if (existing.status === 'PENDING') {
      existing.status = 'FAILED';
      existing.paymentStatus = 'FAILED';
      await existing.save({ session });

      if (existing.roomId && !existing.checkInDate) {
        await RoomInventory.updateOne(
          { roomId: existing.roomId },
          { $inc: { availableRooms: 1, version: 1 } },
          { session }
        );
      }
    }
    return existing;
  });
}

/**
 * Restores room availability & bumps optimistic lock version when a booking is cancelled.
 */
async function restoreRoomSlotOnCancellation(booking, session) {
  if (!booking.roomId) return null;
  const inv = await RoomInventory.findOne({ roomId: booking.roomId }).session(session);
  if (!inv) return null;

  if (!booking.checkInDate) {
    const nextAvail = Math.min(inv.totalRooms, inv.availableRooms + 1);
    const updated = await RoomInventory.findOneAndUpdate(
      { _id: inv._id, version: inv.version },
      { $set: { availableRooms: nextAvail }, $inc: { version: 1 } },
      { returnDocument: 'after', session }
    );
    if (!updated) {
      throw new RetryableLockConflictError('Concurrent inventory update during cancellation; retrying.');
    }
    return updated;
  }

  // Dated bookings are excluded from getOverlappingUsageByRoom once status === CANCELLED; bump version for concurrent readers.
  const bumped = await RoomInventory.findOneAndUpdate(
    { _id: inv._id, version: inv.version },
    { $inc: { version: 1 } },
    { returnDocument: 'after', session }
  );
  if (!bumped) {
    throw new RetryableLockConflictError('Concurrent inventory update during cancellation; retrying.');
  }
  return bumped;
}

/**
 * Cancels a booking inside an ACID transaction, restores room inventory,
 * computes policy refund, and triggers Razorpay refund when eligible.
 */
export async function cancelBookingWithRefund({
  refCode,
  requesterEmail = null,
  isAdmin = false,
  reason = ''
}) {
  const normalizedRef = String(refCode || '').trim().toUpperCase();
  if (!normalizedRef) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Booking reference code is required.');
  }

  const txResult = await withAcidTransaction(async (session) => {
    const existing = await Booking.findOne({ refCode: normalizedRef }).session(session);
    if (!existing) {
      throw new ApiError(404, 'BOOKING_NOT_FOUND', `Booking "${normalizedRef}" was not found.`);
    }

    if (!isAdmin && requesterEmail && existing.guestEmail.toLowerCase() !== requesterEmail.trim().toLowerCase()) {
      throw new ApiError(403, 'FORBIDDEN', 'You can only cancel bookings made under your own email address.');
    }

    if (existing.status === 'CANCELLED') {
      throw new ApiError(409, 'ALREADY_CANCELLED', 'This booking has already been cancelled.');
    }
    if (existing.status === 'FAILED') {
      throw new ApiError(409, 'CANNOT_CANCEL', 'Failed payment bookings are already closed and do not hold rooms.');
    }

    const policy = calculateRefundPolicy(existing);
    const updatedInv = await restoreRoomSlotOnCancellation(existing, session);

    existing.status = 'CANCELLED';
    existing.cancellationReason = String(reason || '').trim().slice(0, 240);
    existing.cancelledAt = new Date();
    existing.refundPercent = policy.refundPercent;
    existing.refundAmount = policy.refundAmount;

    if (policy.refundAmount > 0) {
      existing.paymentStatus = 'REFUND_PENDING';
      existing.refundStatus = 'PENDING';
    } else {
      existing.refundStatus = 'NONE';
    }

    await existing.save({ session });
    return {
      bookingId: existing._id,
      refCode: existing.refCode,
      paymentId: existing.paymentId,
      itemId: existing.itemId,
      roomId: existing.roomId,
      refundAmount: policy.refundAmount,
      refundPercent: policy.refundPercent,
      policyDescription: policy.policyDescription,
      remainingAvailable: updatedInv?.availableRooms ?? null,
      bookingObj: existing.toObject()
    };
  });

  if (txResult.refundAmount <= 0) {
    return {
      booking: txResult.bookingObj,
      refund: {
        refundId: '',
        amount: 0,
        percent: txResult.refundPercent,
        status: 'NONE',
        simulated: false,
        policyDescription: txResult.policyDescription
      },
      remainingAvailable: txResult.remainingAvailable
    };
  }

  try {
    const refund = await issuePaymentRefund({
      paymentId: txResult.paymentId,
      amountInr: txResult.refundAmount,
      notes: {
        bookingRef: txResult.refCode,
        itemId: txResult.itemId,
        reason: String(reason || 'Customer requested cancellation').slice(0, 120)
      }
    });

    const updatedBooking = await Booking.findByIdAndUpdate(
      txResult.bookingId,
      {
        $set: {
          refundId: refund.refundId,
          refundStatus: 'PROCESSED',
          paymentStatus: 'REFUNDED',
          refundedAt: new Date()
        }
      },
      { returnDocument: 'after' }
    ).lean();

    return {
      booking: updatedBooking,
      refund: {
        ...refund,
        amountInr: txResult.refundAmount,
        percent: txResult.refundPercent,
        policyDescription: txResult.policyDescription
      },
      remainingAvailable: txResult.remainingAvailable
    };
  } catch (err) {
    await Booking.findByIdAndUpdate(txResult.bookingId, {
      $set: { refundStatus: 'FAILED' }
    });
    throw new ApiError(502, 'REFUND_FAILED', err.message || 'Booking cancelled and room restored, but payment refund failed.');
  }
}

/**
 * Updates refund fields from Razorpay refund webhook events (`refund.processed` / `refund.failed`).
 */
export async function applyRefundWebhook({ paymentId = '', refundId = '', success = true }) {
  if (!paymentId && !refundId) return null;
  const query = refundId ? { refundId } : { paymentId };
  const update = success
    ? {
        $set: {
          status: 'CANCELLED',
          refundId,
          refundStatus: 'PROCESSED',
          paymentStatus: 'REFUNDED',
          refundedAt: new Date()
        }
      }
    : { $set: { refundStatus: 'FAILED' } };
  return Booking.findOneAndUpdate(query, update, { returnDocument: 'after' }).lean();
}

/**
 * Admin: Creates a new Hotel + RoomInventory atomically.
 */
export async function createAdminHotel(payload) {
  const {
    title,
    category = 'Boutique Heritage',
    location,
    tagline,
    price,
    image,
    badge = 'New Property',
    amenities = ['Complimentary Breakfast', 'High-Speed Wi-Fi', '24/7 Concierge'],
    roomName = 'Deluxe Heritage Room',
    bedType = '1 King Bed',
    sizeSqFt = 420,
    maxGuests = 2,
    availableRooms = 4
  } = payload;

  const numericPrice = Math.max(500, Number(price) || 8500);
  const numericAvailable = Math.max(1, Number(availableRooms) || 4);
  const id = `stay-custom-${crypto.randomBytes(3).toString('hex')}`;
  const roomId = `${id}-rm-1`;
  const resolvedImage = (image || '').trim() || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80';

  const newRoom = {
    id: roomId,
    name: roomName.trim(),
    bedType,
    sizeSqFt: Number(sizeSqFt) || 420,
    maxGuests: Number(maxGuests) || 2,
    availableRooms: numericAvailable,
    price: numericPrice,
    amenities: ['Complimentary Breakfast', 'Rain Shower', 'Wi-Fi']
  };

  return withAcidTransaction(async (session) => {
    const [createdHotel] = await Hotel.create([{
      id,
      type: 'hotel',
      category,
      title: title.trim(),
      tagline: tagline.trim(),
      location: location.trim(),
      price: numericPrice,
      priceUnit: 'night',
      rating: 4.9,
      reviewCount: 1,
      badge,
      featured: true,
      image: resolvedImage,
      gallery: [resolvedImage],
      amenities,
      rooms: [newRoom],
      description: `${title.trim()} in ${location.trim()}. ${tagline.trim()}`,
      highlights: [`Prime location in ${location.trim()}`, 'Verified TripSync India partner property'],
      included: ['Daily breakfast', 'High-speed Wi-Fi', '24/7 TripSync support'],
      isAdminCreated: true
    }], { session });

    await RoomInventory.create([{
      itemId: id,
      roomId,
      roomName: newRoom.name,
      price: newRoom.price,
      totalRooms: numericAvailable,
      availableRooms: numericAvailable,
      version: 0
    }], { session });

    return createdHotel.toObject();
  });
}

/**
 * Admin: Adds a new room category to an existing hotel (seed or custom) atomically.
 */
export async function addRoomToHotel(itemId, roomPayload) {
  const listings = await getAllListings();
  const target = listings.find((l) => l.id === itemId && l.type === 'hotel');
  if (!target) {
    throw new ApiError(404, 'HOTEL_NOT_FOUND', 'Target hotel was not found.');
  }

  const numericPrice = Math.max(500, Number(roomPayload.price) || target.price);
  const numericAvail = Math.max(1, Number(roomPayload.availableRooms) || 3);
  const roomId = `${itemId}-rm-${crypto.randomBytes(2).toString('hex')}`;
  const newRoom = {
    id: roomId,
    name: roomPayload.name.trim(),
    bedType: roomPayload.bedType || '1 King Bed',
    sizeSqFt: Number(roomPayload.sizeSqFt) || 480,
    maxGuests: Number(roomPayload.maxGuests) || 2,
    availableRooms: numericAvail,
    price: numericPrice,
    amenities: Array.isArray(roomPayload.amenities) && roomPayload.amenities.length
      ? roomPayload.amenities
      : ['Breakfast Included', 'High-Speed Wi-Fi']
  };

  return withAcidTransaction(async (session) => {
    const existingDbHotel = await Hotel.findOne({ id: itemId }).session(session);
    if (existingDbHotel) {
      existingDbHotel.rooms.push(newRoom);
      await existingDbHotel.save({ session });
    } else {
      await Hotel.create([{
        ...target,
        rooms: [...(target.rooms || []), newRoom],
        isAdminCreated: false
      }], { session });
    }

    await RoomInventory.create([{
      itemId,
      roomId,
      roomName: newRoom.name,
      price: newRoom.price,
      totalRooms: numericAvail,
      availableRooms: numericAvail,
      version: 0
    }], { session });

    return newRoom;
  });
}
