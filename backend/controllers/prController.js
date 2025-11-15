const PurchaseRequest = require('../models/PurchaseRequest');

const getAllPurchaseRequests = async (req, res) => {
  try {
    const { status, department } = req.query;
    let query = {};

    // Role-based filtering
    if (req.user.role === 'PR Requester') {
      query.requesterId = req.user._id;
    }

    if (status) query.status = status;
    if (department) query.department = department;

    const prs = await PurchaseRequest.find(query)
      .populate('requesterId', 'name email')
      .populate('approverId', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: prs
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

const getPurchaseRequestById = async (req, res) => {
  try {
    const pr = await PurchaseRequest.findById(req.params.id)
      .populate('requesterId', 'name email')
      .populate('approverId', 'name email');

    if (!pr) {
      return res.status(404).json({
        success: false,
        message: 'Purchase request not found'
      });
    }

    // Check if user can access this PR
    if (req.user.role === 'PR Requester' && pr.requesterId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.json({
      success: true,
      data: pr
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

const createPurchaseRequest = async (req, res) => {
  try {
    const prData = {
      ...req.body,
      requesterId: req.user._id,
      requesterName: req.user.name,
      department: req.user.department || req.body.department
    };

    const pr = new PurchaseRequest(prData);
    await pr.save();

    const populatedPR = await PurchaseRequest.findById(pr._id)
      .populate('requesterId', 'name email');

    res.status(201).json({
      success: true,
      message: 'Purchase request created successfully',
      data: populatedPR
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

const updatePurchaseRequest = async (req, res) => {
  try {
    const pr = await PurchaseRequest.findById(req.params.id);
    
    if (!pr) {
      return res.status(404).json({
        success: false,
        message: 'Purchase request not found'
      });
    }

    // Check permissions
    if (req.user.role === 'PR Requester') {
      if (pr.requesterId.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }
      if (pr.status !== 'Draft') {
        return res.status(400).json({
          success: false,
          message: 'Cannot modify submitted purchase request'
        });
      }
    }

    // Handle status updates for approvers
    if (['Approved', 'Rejected'].includes(req.body.status)) {
      if (!['Admin', 'Approver'].includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: 'Insufficient permissions to approve/reject'
        });
      }
      req.body.approverId = req.user._id;
      req.body.approvedDate = new Date();
    }

    const updatedPR = await PurchaseRequest.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('requesterId', 'name email')
     .populate('approverId', 'name email');

    res.json({
      success: true,
      message: 'Purchase request updated successfully',
      data: updatedPR
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

const deletePurchaseRequest = async (req, res) => {
  try {
    const pr = await PurchaseRequest.findById(req.params.id);
    
    if (!pr) {
      return res.status(404).json({
        success: false,
        message: 'Purchase request not found'
      });
    }

    // Check permissions
    if (req.user.role === 'PR Requester') {
      if (pr.requesterId.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }
      if (pr.status !== 'Draft') {
        return res.status(400).json({
          success: false,
          message: 'Cannot delete submitted purchase request'
        });
      }
    }

    await PurchaseRequest.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Purchase request deleted successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getAllPurchaseRequests,
  getPurchaseRequestById,
  createPurchaseRequest,
  updatePurchaseRequest,
  deletePurchaseRequest
};