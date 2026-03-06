const Bus = require('../models/Bus');
const Booking = require('../models/Booking');

// @desc    Get all buses
// @route   GET /api/buses
// @access  Public
const getBuses = async (req, res) => {
    try {
        const { from, to, date } = req.query;
        let query = {};
        if (from) query.from = new RegExp(from, 'i');
        if (to) query.to = new RegExp(to, 'i');
        
        const buses = await Bus.find(query);
        res.json(buses);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Create a bus
// @route   POST /api/admin/buses
// @access  Private/Admin
const createBus = async (req, res) => {
    const { busName, busNumber, from, to, departureTime, arrivalTime, busType, ticketPrice, totalSeats } = req.body;
    try {
        const bus = new Bus({
            busName,
            busNumber,
            from,
            to,
            departureTime,
            arrivalTime,
            busType,
            ticketPrice,
            totalSeats,
            availableSeats: totalSeats // Initialized to total
        });
        const createdBus = await bus.save();
        res.status(201).json(createdBus);
    } catch (error) {
        res.status(400).json({ message: 'Invalid bus data: ' + error.message });
    }
};

// @desc    Update a bus
// @route   PUT /api/admin/buses/:id
// @access  Private/Admin
const updateBus = async (req, res) => {
    try {
        const bus = await Bus.findById(req.params.id);
        if (bus) {
            Object.assign(bus, req.body);
            const updatedBus = await bus.save();
            res.json(updatedBus);
        } else {
            res.status(404).json({ message: 'Bus not found' });
        }
    } catch (error) {
        res.status(400).json({ message: 'Invalid data' });
    }
};

// @desc    Delete a bus
// @route   DELETE /api/admin/buses/:id
// @access  Private/Admin
const deleteBus = async (req, res) => {
    try {
        const bus = await Bus.findById(req.params.id);
        if (bus) {
            await bus.deleteOne();
            res.json({ message: 'Bus removed' });
        } else {
            res.status(404).json({ message: 'Bus not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = { getBuses, createBus, updateBus, deleteBus };
