const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getHeatmap } = require('../controllers/heatmapController');

router.get('/', protect, getHeatmap);

module.exports = router;
