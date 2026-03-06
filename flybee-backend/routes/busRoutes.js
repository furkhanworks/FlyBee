const express = require('express');
const router = express.Router();
const { getBuses } = require('../controllers/busController');

router.route('/').get(getBuses);

module.exports = router;
