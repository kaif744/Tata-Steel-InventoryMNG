const express = require('express');
const {
  getAllMaintenanceLogs,
  getMaintenanceLogById,
  createMaintenanceLog,
  updateMaintenanceLog,
  deleteMaintenanceLog,
  getMaintenanceHistory
} = require('../controllers/maintenanceController');
const { authMiddleware, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Routes accessible by Maintenance and Admin
router.get('/', authorizeRoles('Maintenance', 'Admin'), getAllMaintenanceLogs);
router.get('/:id', authorizeRoles('Maintenance', 'Admin'), getMaintenanceLogById);
router.get('/history/:machineId', authorizeRoles('Maintenance', 'Admin'), getMaintenanceHistory);
router.post('/', authorizeRoles('Maintenance', 'Admin'), createMaintenanceLog);
router.put('/:id', authorizeRoles('Maintenance', 'Admin'), updateMaintenanceLog);
router.delete('/:id', authorizeRoles('Admin'), deleteMaintenanceLog);

module.exports = router;