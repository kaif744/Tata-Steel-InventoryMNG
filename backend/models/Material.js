const mongoose = require('mongoose');

const materialSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Material name is required'],
    trim: true
  },
  code: {
    type: String,
    required: [true, 'Material code is required'],
    unique: true,
    uppercase: true,
    trim: true
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [0, 'Quantity cannot be negative']
  },
  unit: {
    type: String,
    required: [true, 'Unit is required'],
    trim: true
  },
  supplier: {
    type: String,
    required: [true, 'Supplier is required'],
    trim: true
  },
  entryDate: {
    type: Date,
    default: Date.now
  },
  expiryDate: {
    type: Date
  },
  storageLocation: {
    type: String,
    required: [true, 'Storage location is required'],
    trim: true
  },
  lowStockThreshold: {
    type: Number,
    required: [true, 'Low stock threshold is required'],
    min: [0, 'Threshold cannot be negative']
  },
  isLowStock: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Pre-save middleware to check low stock
materialSchema.pre('save', function(next) {
  this.isLowStock = this.quantity <= this.lowStockThreshold;
  next();
});

module.exports = mongoose.model('Material', materialSchema);