const express = require('express');
const {
  getAllMaterials,
  getMaterialById,
  createMaterial,
  updateMaterial,
  deleteMaterial,
  getLowStockMaterials
} = require('../controllers/materialController');
const { authMiddleware, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Routes accessible by Inventory User and Admin
router.get('/', authorizeRoles('Inventory User', 'Admin'), getAllMaterials);
router.get('/low-stock', authorizeRoles('Inventory User', 'Admin'), getLowStockMaterials);
router.get('/:id', authorizeRoles('Inventory User', 'Admin'), getMaterialById);
router.post('/', authorizeRoles('Inventory User', 'Admin'), createMaterial);
router.put('/:id', authorizeRoles('Inventory User', 'Admin'), updateMaterial);
router.delete('/:id', authorizeRoles('Admin'), deleteMaterial);

module.exports = router;