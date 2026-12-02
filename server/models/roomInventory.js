import mongoose from 'mongoose';

const roomInventorySchema = new mongoose.Schema({
  itemId: { type: String, required: true, index: true },
  roomId: { type: String, required: true, unique: true, index: true },
  roomName: { type: String, required: true },
  price: { type: Number, required: true },
  totalRooms: { type: Number, required: true, min: 0 },
  availableRooms: { type: Number, required: true, min: 0 },
  // Explicit version counter for optimistic concurrency control
  version: { type: Number, required: true, default: 0 }
}, { timestamps: true });

roomInventorySchema.index({ itemId: 1, roomId: 1 });

export default mongoose.model('RoomInventory', roomInventorySchema);
