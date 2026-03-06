const express = require('express');
const router = express.Router();
const { getTrains, createTrain, deleteTrain } = require('../controllers/trainController');

router.route('/').get(getTrains).post(createTrain);
router.route('/:id').delete(deleteTrain);

module.exports = router;
