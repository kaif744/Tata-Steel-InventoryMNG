const mongoose = require('mongoose');

const maintenanceLogSchema = new mongoose.Schema({
  machineId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Machine',
    required: [true, 'Machine ID is required']
  },
  maintenanceDate: {
    type: Date,
    required: [true, 'Maintenance date is required']
  },
  issueDescription: {
    type: String,
    required: [true, 'Issue description is required'],
    trim: true
  },
  actionTaken: {
    type: String,
    required: [true, 'Action taken is required'],
    trim: true
  },
  technicianName: {
    type: String,
    required: [true, 'Technician name is required'],
    trim: true
  },
  nextScheduledDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ['Open', 'In Progress', 'Closed'],
    default: 'Open'
  },
  cost: {
    type: Number,
    min: [0, 'Cost cannot be negative']
  },
  partsReplaced: [{
    partName: String,
    quantity: Number,
    cost: Number
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('MaintenanceLog', maintenanceLogSchema);