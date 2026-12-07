import dotenv from 'dotenv';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
import RoomInventory from '../models/roomInventory.js';
import RoomHold from '../models/roomHold.js';
import Booking from '../models/booking.js';
import {
  ensureInventorySeeded,
  acquireRoomHold,
  releaseRoomHold,
  createAtomicBooking,
  finalizeBookingPayment,
  cancelBookingWithRefund
} from '../services/inventoryService.js';
import {
  getRazorpayConfig,
  createPaymentOrder,
  signSimulatedTestPayment,
  verifyPaymentSignature,
  verifyWebhookSignature
} from '../services/paymentService.js';
import { TRAVEL_LISTINGS } from '../../src/data/travelData.js';

const TEST_ITEM = TRAVEL_LISTINGS.find((i) => i.id === 'stay-1');
const LAST_ROOM_ID = 'stay-1-rm-4'; // availableRooms = 1

async function run() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI must be set in server/.env');
  }
  await mongoose.connect(process.env.MONGODB_URI, { dbName: 'tripsync' });
  await ensureInventorySeeded();

  await RoomHold.deleteMany({ roomId: LAST_ROOM_ID });
  await Booking.deleteMany({ roomId: LAST_ROOM_ID, guestEmail: /^concurrency-test/ });
  await RoomInventory.updateOne({ roomId: LAST_ROOM_ID }, { $set: { availableRooms: 1, totalRooms: 1 } });

  try {
    // 1. Concurrent Hold Race on Last Room
    const holdResults = await Promise.allSettled([
      acquireRoomHold({ itemId: 'stay-1', roomId: LAST_ROOM_ID, holderSession: 'user-A' }),
      acquireRoomHold({ itemId: 'stay-1', roomId: LAST_ROOM_ID, holderSession: 'user-B' })
    ]);
    const holdWins = holdResults.filter((r) => r.status === 'fulfilled');
    const holdLosses = holdResults.filter((r) => r.status === 'rejected');
    console.log('1) Concurrent Hold Race:', { wins: holdWins.length, conflicts: holdLosses.length, code: holdLosses[0]?.reason?.code });
    if (holdWins.length !== 1 || holdLosses.length !== 1 || holdLosses[0].reason.code !== 'ROOM_SOLD_OUT') {
      throw new Error('Concurrent hold race test failed!');
    }

    // 2. Release Hold
    const releaseRes = await releaseRoomHold(holdWins[0].value.holdToken);
    console.log('2) Release Hold:', releaseRes);
    if (!releaseRes.released || releaseRes.remainingAvailable !== 1) {
      throw new Error('Release hold failed to restore availability!');
    }

    // 3. Concurrent Booking Race on Overlapping Dates (ACID + Optimistic Lock)
    const dateOverlapResults = await Promise.allSettled([
      createAtomicBooking({
        item: TEST_ITEM,
        roomId: LAST_ROOM_ID,
        checkInDate: '2026-12-20',
        checkOutDate: '2026-12-23',
        guestCount: 2,
        guestName: 'Date User A',
        guestEmail: 'concurrency-test-da@tripsync.in'
      }),
      createAtomicBooking({
        item: TEST_ITEM,
        roomId: LAST_ROOM_ID,
        checkInDate: '2026-12-21',
        checkOutDate: '2026-12-24',
        guestCount: 2,
        guestName: 'Date User B',
        guestEmail: 'concurrency-test-db@tripsync.in'
      })
    ]);
    const dWins = dateOverlapResults.filter((r) => r.status === 'fulfilled');
    const dLosses = dateOverlapResults.filter((r) => r.status === 'rejected');
    console.log('3) Concurrent Overlapping Dates Race:', { wins: dWins.length, conflicts: dLosses.length, code: dLosses[0]?.reason?.code });
    if (dWins.length !== 1 || dLosses.length !== 1 || dLosses[0].reason.code !== 'ROOM_SOLD_OUT') {
      throw new Error('Concurrent overlapping dates test failed!');
    }

    // 4. Non-Overlapping Future Dates Succeed
    const nonOverlap = await createAtomicBooking({
      item: TEST_ITEM,
      roomId: LAST_ROOM_ID,
      checkInDate: '2026-12-26',
      checkOutDate: '2026-12-28',
      guestCount: 2,
      guestName: 'Date User C',
      guestEmail: 'concurrency-test-dc@tripsync.in'
    });
    console.log('4) Non-Overlapping Future Dates:', { refCode: nonOverlap.booking.refCode, nights: nonOverlap.booking.nights });

    // 5. Expired Hold Rejection + Auto-Reclamation
    const shortHold = await acquireRoomHold({ itemId: 'stay-1', roomId: LAST_ROOM_ID, holderSession: 'user-exp', durationMs: 1200 });
    await new Promise((r) => setTimeout(r, 1500));
    let expiredCode = '';
    try {
      await createAtomicBooking({
        item: TEST_ITEM,
        roomId: LAST_ROOM_ID,
        holdToken: shortHold.holdToken,
        nights: 1,
        guestCount: 1,
        guestName: 'Expired User',
        guestEmail: 'concurrency-test-exp@tripsync.in'
      });
    } catch (err) {
      expiredCode = err.code;
    }
    const invAfterExp = await RoomInventory.findOne({ roomId: LAST_ROOM_ID }).lean();
    console.log('5) Expired Hold Reclamation:', { expiredCode, availableRooms: invAfterExp.availableRooms });
    if (expiredCode !== 'HOLD_EXPIRED' || invAfterExp.availableRooms !== 1) {
      throw new Error('Expired hold reclamation failed!');
    }

    // 6. Payment PENDING -> CONFIRMED + Webhook Signature Verification
    const pendingRes = await createAtomicBooking({
      item: TEST_ITEM,
      roomId: LAST_ROOM_ID,
      checkInDate: '2027-01-05',
      checkOutDate: '2027-01-07',
      guestCount: 2,
      guestName: 'Payment Test User',
      guestEmail: 'concurrency-test-pay@tripsync.in',
      initialStatus: 'PENDING'
    });
    const order = await createPaymentOrder({ amountInr: pendingRes.booking.grandTotal, receipt: pendingRes.booking.refCode });
    pendingRes.booking.paymentOrderId = order.orderId;
    await pendingRes.booking.save();

    const cfg = getRazorpayConfig();
    if (!cfg.hasLiveTestKeys) {
      const paymentId = 'pay_test_automated_123';
      const sig = signSimulatedTestPayment({ orderId: order.orderId, paymentId });
      if (!verifyPaymentSignature({ orderId: order.orderId, paymentId, signature: sig })) {
        throw new Error('Payment signature verification failed!');
      }
    }

    const webhookPayload = JSON.stringify({
      event: 'payment.captured',
      payload: { payment: { entity: { id: 'pay_test_wh_1', order_id: order.orderId } } }
    });
    const whSig = crypto.createHmac('sha256', cfg.webhookSecret).update(webhookPayload).digest('hex');
    if (!verifyWebhookSignature(webhookPayload, whSig)) {
      throw new Error('Webhook signature verification failed!');
    }
    const finalized = await finalizeBookingPayment({
      orderId: order.orderId,
      paymentId: 'pay_test_wh_1',
      signature: whSig,
      success: true
    });
    console.log('6) Payment PENDING -> CONFIRMED via Webhook HMAC:', { status: finalized.status, paymentStatus: finalized.paymentStatus });
    if (finalized.status !== 'CONFIRMED' || finalized.paymentStatus !== 'PAID') {
      throw new Error('Payment state transition failed!');
    }

    // 7. Booking Cancellation, Refund Calculation & Inventory Restoration
    const cancelRes = await cancelBookingWithRefund({
      refCode: finalized.refCode,
      requesterEmail: finalized.guestEmail,
      isAdmin: false,
      reason: 'Automated cancellation & refund verification'
    });
    console.log('7) Cancellation & Refund:', {
      status: cancelRes.booking.status,
      paymentStatus: cancelRes.booking.paymentStatus,
      refundPercent: cancelRes.booking.refundPercent,
      refundAmount: cancelRes.booking.refundAmount,
      refundId: cancelRes.booking.refundId
    });
    if (
      cancelRes.booking.status !== 'CANCELLED' ||
      cancelRes.booking.paymentStatus !== 'REFUNDED' ||
      cancelRes.booking.refundPercent !== 100 ||
      cancelRes.booking.refundAmount !== finalized.grandTotal ||
      !cancelRes.booking.refundId
    ) {
      throw new Error('Booking cancellation & refund state transition failed!');
    }

    // Double-cancel must reject with 409 ALREADY_CANCELLED
    let doubleCancelCode = '';
    try {
      await cancelBookingWithRefund({
        refCode: finalized.refCode,
        requesterEmail: finalized.guestEmail
      });
    } catch (err) {
      doubleCancelCode = err.code;
    }
    if (doubleCancelCode !== 'ALREADY_CANCELLED') {
      throw new Error(`Expected ALREADY_CANCELLED on second cancel, got ${doubleCancelCode}`);
    }

    // Re-booking those exact dates must now succeed because cancellation restored slot availability
    const rebook = await createAtomicBooking({
      item: TEST_ITEM,
      roomId: LAST_ROOM_ID,
      checkInDate: '2027-01-05',
      checkOutDate: '2027-01-07',
      guestCount: 2,
      guestName: 'Rebook Tester',
      guestEmail: 'concurrency-test-rebook@tripsync.in'
    });
    console.log('8) Slot Restored & Re-Booked After Cancellation:', { refCode: rebook.booking.refCode });

    console.log('ALL_SUITE_TESTS_PASSED');
  } finally {
    await RoomHold.deleteMany({ roomId: LAST_ROOM_ID });
    await Booking.deleteMany({ roomId: LAST_ROOM_ID, guestEmail: /^concurrency-test/ });
    await RoomInventory.updateOne({ roomId: LAST_ROOM_ID }, { $set: { availableRooms: 1, version: 0 } });
    await mongoose.disconnect();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
