const express = require('express');

const {
  createReport,
  getAllReports,
  getMyReports,
  getIssueById,
  listIssues,
} = require('../controllers/reportController');

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

// Preserve both response formats for the two mounted API prefixes.
router.get('/', protect, (req, res) => {
  if (req.baseUrl.endsWith('/issues')) {
    return listIssues(req, res);
  }

  return getAllReports(req, res);
});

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