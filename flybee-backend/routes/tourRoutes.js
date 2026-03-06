const express = require('express');
const router = express.Router();
const Tour = require('../models/Tour');

// @desc    Get all tours
// @route   GET /api/tours
// @access  Public
router.get('/', async (req, res) => {
  const tours = await Tour.find({});
  res.json(tours);
});

// @desc    Get single tour
// @route   GET /api/tours/:id
// @access  Public
router.get('/:id', async (req, res) => {
  const tour = await Tour.findById(req.params.id);
  if (tour) {
    res.json(tour);
  } else {
    res.status(404).json({ message: 'Tour not found' });
  }
});

module.exports = router;
