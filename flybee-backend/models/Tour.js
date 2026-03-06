const mongoose = require('mongoose');

const tourSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: { type: String, required: true },
  duration: { type: String, required: true },
  price: { type: Number, required: true },
  description: { type: String, required: true },
  images: [{ type: String }],
  itinerary: [{ day: Number, title: String, description: String }],
  hotelIncluded: { type: Boolean, default: true },
  mealsIncluded: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Tour', tourSchema);
