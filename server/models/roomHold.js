import mongoose from 'mongoose';

const roomHoldSchema = new mongoose.Schema({
  holdToken: { type: String, required: true, unique: true, index: true },
  itemId: { type: String, required: true, index: true },
  roomId: { type: String, required: true, index: true },
  roomName: { type: String, required: true },
  quantity: { type: Number, required: true, default: 1, min: 1 },
  checkInDate: { type: Date, default: null },
  checkOutDate: { type: Date, default: null },
  holderSession: { type: String, default: '' },
  status: {
    type: String,
    enum: ['HOLD', 'CONFIRMED', 'RELEASED', 'EXPIRED'],
    default: 'HOLD',
    index: true
  },
  expiresAt: { type: Date, required: true, index: true },
  bookingRef: { type: String, default: '' }
}, { timestamps: true });

roomHoldSchema.index({ roomId: 1, status: 1, expiresAt: 1 });

export default mongoose.model('RoomHold', roomHoldSchema);
