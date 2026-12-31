const express = require('express');
const router = express.Router();
const { getStats } = require('../controllers/statsController');

// Public/Admin stats endpoint (replaces get_stats.php)
router.get('/', getStats);

module.exports = router;
