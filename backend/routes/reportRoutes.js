
const express = require('express');

const {
  createReport,
  getMyReports,
  getReportById,
} = require('../controllers/reportController');

const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// All report routes require authentication
router.post('/', protect, createReport);
router.get('/my-reports', protect, getMyReports);
router.get('/:id', protect, getReportById);

module.exports = router;
