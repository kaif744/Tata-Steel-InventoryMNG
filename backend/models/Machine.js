const mongoose = require('mongoose');

const machineSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Machine name is required'],
    trim: true
  },
  code: {
    type: String,
    required: [true, 'Machine code is required'],
    unique: true,
    uppercase: true,
    trim: true
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true
  },
  purchaseDate: {
    type: Date,
    required: [true, 'Purchase date is required']
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'Under Maintenance'],
    default: 'Active'
  },
  assignedDepartment: {
    type: String,
    required: [true, 'Assigned department is required'],
    trim: true
  },
  specifications: {
    type: String,
    trim: true
  },
  warrantyExpiry: {
    type: Date
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Machine', machineSchema);