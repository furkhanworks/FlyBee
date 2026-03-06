const express = require('express');
const router = express.Router();
const Hotel = require('../models/Hotel');

// @desc    Get all hotels
// @route   GET /api/hotels
// @access  Public
router.get('/', async (req, res) => {
  const { city, price, rating } = req.query;
  let query = {};
  if (city) query.city = new RegExp(city, 'i');
  if (price) query.pricePerNight = { $lte: price };
  if (rating) query.rating = { $gte: rating };

  const hotels = await Hotel.find(query);
  res.json(hotels);
});

// @desc    Get single hotel
// @route   GET /api/hotels/:id
// @access  Public
router.get('/:id', async (req, res) => {
  const hotel = await Hotel.findById(req.params.id);
  if (hotel) {
    res.json(hotel);
  } else {
    res.status(404).json({ message: 'Hotel not found' });
  }
});

module.exports = router;
