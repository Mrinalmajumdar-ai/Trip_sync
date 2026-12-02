import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true, trim: true },
  bedType: { type: String, default: '1 King Bed' },
  sizeSqFt: { type: Number, default: 420 },
  maxGuests: { type: Number, default: 2 },
  availableRooms: { type: Number, default: 4, min: 0 },
  price: { type: Number, required: true, min: 0 },
  amenities: { type: [String], default: ['Complimentary Breakfast', 'Wi-Fi'] }
}, { _id: false });

const hotelSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  type: { type: String, enum: ['hotel', 'tour', 'flight', 'car'], default: 'hotel' },
  category: { type: String, default: 'Boutique Resort' },
  title: { type: String, required: true, trim: true },
  tagline: { type: String, required: true, trim: true },
  location: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  priceUnit: { type: String, default: 'night' },
  rating: { type: Number, default: 4.85 },
  reviewCount: { type: Number, default: 24 },
  badge: { type: String, default: 'New Listing' },
  featured: { type: Boolean, default: false },
  image: { type: String, required: true },
  gallery: { type: [String], default: [] },
  amenities: { type: [String], default: [] },
  rooms: { type: [roomSchema], default: [] },
  description: { type: String, default: '' },
  highlights: { type: [String], default: [] },
  included: { type: [String], default: [] },
  cancellationPolicy: { type: String, default: 'Free cancellation up to 48 hours before check-in.' },
  isAdminCreated: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('Hotel', hotelSchema);
