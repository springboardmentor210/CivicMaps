const express = require('express');

const {
  createReport,
  getMyReports,
  getIssueById,
  listIssues,
} = require('../controllers/reportController');

const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, listIssues);
router.post('/', protect, createReport);
router.get('/my-reports', protect, getMyReports);
router.get('/:id', protect, getIssueById);

module.exports = router;