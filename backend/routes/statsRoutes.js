const express = require('express');
const router = express.Router();
const statsController = require('../controllers/statsController');

// Define routes
router.get('/dashboard', statsController.getDashboardStats);
router.get('/charts', statsController.getChartStats);

module.exports = router;
