const mongoose = require('mongoose');
const Report = require('../models/Report');

// Create a new report
const createReport = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      images,
      latitude,
      longitude,
      address,
    } = req.body;

    // Validate required text fields
    if (
      !title?.trim() ||
      !description?.trim() ||
      !category?.trim() ||
      !address?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, category and address are required.',
      });
    }

    // Validate coordinates
    const lat = Number(latitude);
    const lng = Number(longitude);

    if (
      latitude === undefined ||
      longitude === undefined ||
      latitude === '' ||
      longitude === '' ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      return res.status(400).json({
        success: false,
        message: 'Valid latitude and longitude are required.',
      });
    }

    // Validate images
    if (!Array.isArray(images) || images.length < 2 || images.length > 4) {
      return res.status(400).json({
        success: false,
        message: 'A report must contain between 2 and 4 images.',
      });
    }

    // Create report
    const report = await Report.create({
      user: req.user._id,
      title,
      description,
      category,
      images,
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
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Server error. Please try again.',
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
      reports,
    });
  } catch (error) {
    console.error('Fetch my reports failed:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Server error. Please try again.',
    });
  }
};

// Get a particular report by ID
const getReportById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid report ID.',
      });
    }

    const report = await Report.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found.',
      });
    }

    return res.status(200).json({
      success: true,
      report,
    });
  } catch (error) {
    console.error('Fetch report failed:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Server error. Please try again.',
    });
  }
};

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

const listIssues = async (req, res) => {
  try {
    const filter = {};
    if (typeof req.query.status === 'string') filter.status = req.query.status;
    if (typeof req.query.category === 'string') filter.category = req.query.category;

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

module.exports = {createReport, getMyReports, getReportById, listIssues};