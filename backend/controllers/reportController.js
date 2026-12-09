const mongoose = require('mongoose');
const Report = require('../models/Report');
const { createNotification } = require('../utils/notify');

const STATUSES = Report.schema.path('status').enumValues;

const isText = (value, max) =>
  typeof value === 'string' && value.trim() !== '' && value.trim().length <= max;

const parseCoordinate = (value, limit) => {
  const usable =
    typeof value === 'number' ||
    (typeof value === 'string' && /^-?\d+(\.\d+)?$/.test(value.trim()));

  if (!usable) return null;

  const number = Number(value);
  return Number.isFinite(number) && Math.abs(number) <= limit ? number : null;
};

const cleanImages = (images) => {
  if (!Array.isArray(images) || images.length < 2 || images.length > 4) return null;

  const cleaned = [];

  for (const image of images) {
    if (!image || typeof image.url !== 'string' || image.url.length > 2048) return null;

    let parsed;

    try {
      parsed = new URL(image.url.trim());
    } catch {
      return null;
    }

    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;

    cleaned.push({
      url: parsed.href,
      storageKey: typeof image.storageKey === 'string' ? image.storageKey : null,
      provider: typeof image.provider === 'string' ? image.provider : null,
    });
  }

  return cleaned;
};

// Create a new report
const createReport = async (req, res) => {
  try {
    const { title, description, category, images, latitude, longitude, address } = req.body;

    const errors = {};

    if (!isText(title, 120)) errors.title = 'Title is required (up to 120 characters).';

    if (!isText(description, 2000)) {
      errors.description = 'Description is required (up to 2000 characters).';
    }

    if (!isText(category, 50)) errors.category = 'Category is required.';
    if (!isText(address, 300)) errors.address = 'Address is required (up to 300 characters).';

    const lat = parseCoordinate(latitude, 90);
    const lng = parseCoordinate(longitude, 180);

    if (lat === null || lng === null) {
      errors.location = 'Valid latitude and longitude are required.';
    }

    const cleanedImages = cleanImages(images);

    if (!cleanedImages) errors.images = 'Provide 2 to 4 valid image links.';

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Please fix the highlighted fields.',
        errors,
      });
    }

    const report = await Report.create({
      user: req.user._id,
      title,
      description,
      category,
      images: cleanedImages,
      latitude: lat,
      longitude: lng,
      address,
    });

    return res.status(201).json({
      success: true,
      message: 'Report submitted successfully.',
      report,
    });
  } catch (error) {
    console.error('Create report failed:', error.message);

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Please check the information you entered.',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Server error. Please try again.',
    });
  }
};

// Get all reports for the community feed
const getAllReports = async (req, res) => {
  try {
    const reports = await Report.find()
      .populate('user', 'firstName lastName')
      .sort({ createdAt: -1 });

    const formattedReports = reports.map((report) => {
      const reportObject = report.toObject();

      return {
        ...reportObject,
        id: report._id.toString(),
        reporter: report.user
          ? {
              id: report.user._id.toString(),
              firstName: report.user.firstName,
              lastName: report.user.lastName,
            }
          : null,
        user: undefined,
      };
    });

    return res.status(200).json({
      success: true,
      count: formattedReports.length,
      reports: formattedReports,
    });
  } catch (error) {
    console.error('Fetch community reports failed:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch community reports.',
    });
  }
};

// Get all reports submitted by the logged-in user
const getMyReports = async (req, res) => {
  try {
    const reports = await Report.find({ user: req.user._id })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: reports.length,
      reports: reports.map((report) => ({
        ...report.toObject(),
        id: report._id.toString(),
      })),
    });
  } catch (error) {
    console.error('Fetch my reports failed:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Server error. Please try again.',
    });
  }
};

// Convert a report to the issue API response format
const toIssueResponse = (report) => ({
  id: report._id,
  title: report.title,
  description: report.description,
  category: report.category,
  status: report.status,
  location: report.address,
  address: report.address,
  latitude: report.latitude,
  longitude: report.longitude,
  images: report.images.map((image) => image.url),
  createdAt: report.createdAt,
});

// Get a particular report by ID
const getIssueById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid report ID.' });
    }

    const report = await Report.findById(id).populate('user', 'firstName lastName');

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found.' });
    }

    const owner = report.user;

    return res.status(200).json({
      success: true,
      issue: {
        ...toIssueResponse(report),
        reporter: owner ? `${owner.firstName} ${owner.lastName.charAt(0)}.` : 'Unknown',
        isOwner: owner ? owner._id.equals(req.user._id) : false,
      },
    });
  } catch (error) {
    console.error('Fetch issue failed:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Server error. Please try again.',
    });
  }
};

// List issues for the existing issues API
const listIssues = async (req, res) => {
  try {
    const filter = {};

    if (typeof req.query.status === 'string') {
      filter.status = req.query.status;
    }

    if (typeof req.query.category === 'string') {
      filter.category = req.query.category;
    }

    const reports = await Report.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: reports.length,
      issues: reports.map(toIssueResponse),
    });
  } catch (error) {
    console.error('List issues failed:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Server error. Please try again.',
    });
  }
};

const updateIssueStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid report ID.' });
    }

    if (typeof status !== 'string' || !STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${STATUSES.join(', ')}.`,
      });
    }

    const report = await Report.findById(id);

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found.' });
    }

    if (report.status !== status) {
      report.status = status;
      await report.save();

      createNotification(report.user, {
        title: 'Your report status changed',
        message: `"${report.title}" is now ${status}.`,
        reportId: report._id,
      }).catch((error) => {
        console.error('Status notification failed:', error.message);
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Status updated.',
      issue: toIssueResponse(report),
    });
  } catch (error) {
    console.error('Update status failed:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error. Please try again.',
    });
  }
};

module.exports = {createReport, getMyReports, getIssueById, listIssues, updateIssueStatus};
module.exports = {
  createReport,
  getAllReports,
  getMyReports,
  getIssueById,
  listIssues,
};
