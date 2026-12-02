import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  refCode: { type: String, required: true, unique: true },
  itemId: { type: String, required: true, index: true },
  itemTitle: { type: String, required: true },
  roomId: { type: String, default: '', index: true },
  roomName: { type: String, default: '' },
  holdToken: { type: String, default: '' },
  location: String,
  checkInDate: { type: Date, default: null, index: true },
  checkOutDate: { type: Date, default: null, index: true },
  nights: { type: Number, default: 1 },
  guestCount: { type: Number, default: 1 },
  guestName: { type: String, required: true },
  guestEmail: { type: String, required: true, index: true },
  specialNotes: String,
  promoCodeApplied: String,
  baseSubtotal: Number,
  discountAmount: Number,
  taxesAndFees: Number,
  grandTotal: Number,
  currency: { type: String, default: 'INR' },
  currencySymbol: { type: String, default: '₹' },
  status: {
    type: String,
    enum: ['PENDING', 'CONFIRMED', 'FAILED', 'CANCELLED'],
    default: 'CONFIRMED',
    index: true
  },
  paymentProvider: { type: String, default: 'razorpay' },
  paymentStatus: {
    type: String,
    enum: ['PENDING', 'PAID', 'FAILED'],
    default: 'PAID'
  },
  paymentOrderId: { type: String, default: '', index: true },
  paymentId: { type: String, default: '' },
  paymentSignature: { type: String, default: '' }
}, { timestamps: true });

bookingSchema.index({ roomId: 1, status: 1, checkInDate: 1, checkOutDate: 1 });

export default mongoose.model('Booking', bookingSchema);
