const mongoose = require('mongoose');

const trainSchema = new mongoose.Schema({
  trainName: { type: String, required: true },
  trainNumber: { type: String, required: true, unique: true },
  from: { type: String, required: true },
  to: { type: String, required: true },
  departureTime: { type: Date, required: true },
  arrivalTime: { type: Date, required: true },
  classType: { type: String, required: true },
  price: { type: Number, required: true },
});

const Train = mongoose.model('Train', trainSchema);

module.exports = Train;
