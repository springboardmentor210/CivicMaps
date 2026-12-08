const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const convert = require('heic-convert');
const { detectImageType } = require('../utils/imageType');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');

const uploadImages = async (req, res) => {
  try {
    const files = req.files || [];

    if (files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Choose 1 to 4 images to upload.',
      });
    }

    const checked = files.map((file) => ({ file, type: detectImageType(file.buffer) }));

    if (checked.some((item) => !item.type)) {
      return res.status(400).json({
        success: false,
        message: 'Only JPG, PNG, WebP or HEIC images are allowed.',
      });
    }

    const prepared = [];
    for (const { file, type } of checked) {
      if (type !== 'heic') {
        prepared.push({ data: file.buffer, extension: type });
        continue;
      }

      try {
        const converted = await convert({ buffer: file.buffer, format: 'JPEG', quality: 0.85 });
        prepared.push({ data: Buffer.from(converted), extension: 'jpg' });
      } catch {
        return res.status(400).json({
          success: false,
          message: 'Could not read this HEIC image. Try another photo.',
        });
      }
    }

    await fs.mkdir(UPLOAD_DIR, { recursive: true });

    const baseUrl = process.env.PUBLIC_URL || `http://localhost:${process.env.PORT || 5000}`;
    const images = [];

    for (const { data, extension } of prepared) {
      const name = `${crypto.randomBytes(16).toString('hex')}.${extension}`;
      await fs.writeFile(path.join(UPLOAD_DIR, name), data);
      images.push({ url: `${baseUrl}/uploads/${name}`, storageKey: name, provider: 'local' });
    }

    return res.status(201).json({ success: true, images });
  } catch (error) {
    console.error('Upload failed:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error. Please try again.',
    });
  }
};

module.exports = { uploadImages };