const Booking = require('../models/Booking');

// Create a booking (Pending by default)
const createBooking = async (req, res) => {
  try {
    const {
      type,
      itemId,
      itemDetails,
      customerName,
      customerEmail,
      from,
      to,
      travelDate,
      seatNumber,
      baseFare
    } = req.body;

    if (!type || !itemId || !itemDetails || !customerName || !customerEmail || !from || !to || !travelDate || !baseFare) {
      return res.status(400).json({ message: 'Missing required booking fields' });
    }

    const convenienceFee = 250;
    const gst = (Number(baseFare) + convenienceFee) * 0.18;
    const totalAmount = Number(baseFare) + convenienceFee + gst;

    const booking = new Booking({
      userId: req.user?._id,
      customerName,
      customerEmail,
      type,
      itemId,
      itemDetails,
      travelDate,
      from,
      to,
      seatNumber: seatNumber || 'NA',
      baseFare,
      convenienceFee,
      gst,
      totalAmount,
      status: 'Pending'
    });

    const created = await booking.save();
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ message: 'Booking creation failed', error: error.message });
  }
};

const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load bookings' });
  }
};

module.exports = { createBooking, getMyBookings };
