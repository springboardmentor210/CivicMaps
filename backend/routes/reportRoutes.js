const express = require('express');

const {
  createReport,
  getMyReports,
  getIssueById,
  listIssues,
} = require('../controllers/reportController');

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

router.get('/', protect, listIssues);
router.post('/', protect, createReport);
router.get('/my-reports', protect, getMyReports);
router.get('/:id', protect, getIssueById);
router.patch(
  '/:id/status',
  protect,
  authorize('field_worker', 'moderator', 'civic_officer', 'admin'),
  updateIssueStatus
);

module.exports = router;