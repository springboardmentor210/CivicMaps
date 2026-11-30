
const mongoose = require('mongoose');

// Schema for individual report images
const reportImageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
      trim: true,
    },
    storageKey: {
      type: String,
      default: null,
    },
    provider: {
      type: String,
      default: null,
    },
  },
  { _id: false }
);

// Main Report Schema
const reportSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    images: {
      type: [reportImageSchema],
      default: [],
      validate: {
        validator: function (images) {
          return images.length >= 2 && images.length <= 4;
        },
        message: 'A report must contain between 2 and 4 images.',
      },
    },

    latitude: {
      type: Number,
      required: true,
    },

    longitude: {
      type: Number,
      required: true,
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    status: {
      type: String,
      enum: ['Pending', 'In Review', 'In Progress', 'Resolved'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);
