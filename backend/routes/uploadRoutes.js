const express = require('express');
const multer = require('multer');
const { uploadImages } = require('../controllers/uploadController');
const { protect } = require('../middleware/authMiddleware');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 4 },
});

const handleUpload = (req, res, next) =>
  upload.array('images', 4)(req, res, (error) => {
    if (!error) return next();

    const message =
      error.code === 'LIMIT_FILE_SIZE'
        ? 'Each image must be 5 MB or smaller.'
        : 'Upload 1 to 4 images using the field name "images".';

    return res.status(400).json({ success: false, message });
  });

const router = express.Router();

router.post('/images', protect, handleUpload, uploadImages);

module.exports = router;