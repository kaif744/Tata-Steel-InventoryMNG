const express = require('express');
const {
  getAllPurchaseRequests,
  getPurchaseRequestById,
  createPurchaseRequest,
  updatePurchaseRequest,
  deletePurchaseRequest
} = require('../controllers/prController');
const { authMiddleware, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Routes with different access levels
router.get('/', authorizeRoles('PR Requester', 'Approver', 'Admin'), getAllPurchaseRequests);
router.get('/:id', authorizeRoles('PR Requester', 'Approver', 'Admin'), getPurchaseRequestById);
router.post('/', authorizeRoles('PR Requester', 'Admin'), createPurchaseRequest);
router.put('/:id', authorizeRoles('PR Requester', 'Approver', 'Admin'), updatePurchaseRequest);
router.delete('/:id', authorizeRoles('PR Requester', 'Admin'), deletePurchaseRequest);

module.exports = router;