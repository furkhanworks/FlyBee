const express = require('express');
const router = express.Router();
const { createBus, updateBus, deleteBus, getBuses } = require('../controllers/busController');
const { generateInvoice } = require('../controllers/invoiceController');
const Booking = require('../models/Booking');
const Bus = require('../models/Bus');

// --- Bus Management Routes ---
router.route('/buses').get(getBuses).post(createBus);
router.route('/buses/:id').put(updateBus).delete(deleteBus);

// --- Booking Management & Ticket Acceptance ---
// @desc    Create a mock booking (for demo)
router.post('/bookings/mock', async (req, res) => {
    try {
        const booking = new Booking(req.body);
        const createdBooking = await booking.save();
        res.status(201).json(createdBooking);
    } catch (error) {
        res.status(400).json({ message: 'Error creating mock booking: ' + error.message });
    }
});

// @desc    Get all bookings (admin view)
router.get('/bookings', async (req, res) => {
    try {
        const bookings = await Booking.find().sort({ createdAt: -1 });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Approve/Reject booking
router.put('/bookings/:id/status', async (req, res) => {
    const { status, adminRemark } = req.body;
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });

        booking.status = status;
        if (adminRemark) booking.adminRemark = adminRemark;

        // Auto-generate invoice number on approval
        if ((status === 'Approved' || status === 'Confirmed') && !booking.invoiceNumber) {
            booking.invoiceNumber = 'INV-' + booking.bookingId;
        }

        // Seat logic for buses
        if (booking.type === 'Bus') {
            const bus = await Bus.findById(booking.itemId);
            if (bus) {
                if ((status === 'Approved' || status === 'Confirmed') && booking.status !== 'Approved' && booking.status !== 'Confirmed') {
                    // Only decrease if it's the first time being approved
                    if (bus.availableSeats > 0) {
                        bus.availableSeats -= 1;
                        await bus.save();
                    }
                } else if (status === 'Rejected' && (booking.status === 'Approved' || booking.status === 'Confirmed')) {
                    // Only increase if it was previously approved
                    bus.availableSeats += 1;
                    await bus.save();
                }
            }
        }

        const updatedBooking = await booking.save();
        res.json(updatedBooking);
    } catch (error) {
        res.status(400).json({ message: 'Error updating status' });
    }
});

// --- Invoice Generation ---
router.get('/invoice/:bookingId', generateInvoice);

// --- Admin Stats ---
router.get('/stats', async (req, res) => {
    try {
        const totalBuses = await Bus.countDocuments();
        const totalBookings = await Booking.countDocuments();
        const pendingBookings = await Booking.countDocuments({ status: 'Pending' });
        const confirmedBookings = await Booking.countDocuments({ status: { $in: ['Approved', 'Confirmed'] } });
        
        const revenueResult = await Booking.aggregate([
            { $match: { status: { $in: ['Approved', 'Confirmed'] } } },
            { $group: { _id: null, total: { $sum: '$totalAmount' } } }
        ]);

        const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

        res.json({
            totalBuses,
            totalBookings,
            pendingBookings,
            confirmedBookings,
            totalRevenue
        });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
