const mongoose = require('mongoose');

const purchaseRequestSchema = new mongoose.Schema({
  requesterName: {
    type: String,
    required: [true, 'Requester name is required'],
    trim: true
  },
  requesterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Requester ID is required']
  },
  department: {
    type: String,
    required: [true, 'Department is required'],
    trim: true
  },
  prType: {
    type: String,
    enum: ['Material', 'Machine'],
    required: [true, 'PR type is required']
  },
  itemName: {
    type: String,
    required: [true, 'Item name is required'],
    trim: true
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [1, 'Quantity must be at least 1']
  },
  estimatedCost: {
    type: Number,
    min: [0, 'Cost cannot be negative']
  },
  justification: {
    type: String,
    required: [true, 'Justification is required'],
    trim: true
  },
  requiredByDate: {
    type: Date,
    required: [true, 'Required by date is required']
  },
  status: {
    type: String,
    enum: ['Draft', 'Submitted', 'Approved', 'Rejected', 'Ordered', 'Received'],
    default: 'Draft'
  },
  approverComment: {
    type: String,
    trim: true
  },
  approverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedDate: {
    type: Date
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Urgent'],
    default: 'Medium'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('PurchaseRequest', purchaseRequestSchema);