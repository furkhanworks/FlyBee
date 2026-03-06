const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  bookingId: { 
    type: String, 
    required: true, 
    unique: true, 
    default: () => 'FB-' + Math.random().toString(36).substr(2, 9).toUpperCase() 
  },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false }, // Optional for guest demo
  customerName: { type: String, required: true },
  customerEmail: { type: String, required: true },
  type: { type: String, enum: ['Flight', 'Train', 'Bus', 'Hotel', 'Tour'], required: true },
  itemId: { type: mongoose.Schema.Types.ObjectId, required: true }, // Refers to item document ID
  itemDetails: { type: Object, required: true }, // Snapshot of the item at booking time
  travelDate: { type: Date, required: true },
  from: { type: String, required: true },
  to: { type: String, required: true },
  seatNumber: { type: String, required: false },
  status: { 
    type: String, 
    enum: ['Pending', 'Approved', 'Rejected', 'Confirmed'], 
    default: 'Pending' 
  },
  adminRemark: { type: String },
  baseFare: { type: Number, required: true },
  convenienceFee: { type: Number, default: 250 },
  gst: { type: Number, required: true },
  totalAmount: { type: Number, required: true },
  invoiceNumber: { type: String, unique: true }
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);
