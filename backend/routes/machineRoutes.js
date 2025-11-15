const express = require('express');
const {
  getAllMachines,
  getMachineById,
  createMachine,
  updateMachine,
  deleteMachine
} = require('../controllers/machineController');
const { authMiddleware, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Routes accessible by Maintenance and Admin
router.get('/', authorizeRoles('Maintenance', 'Admin'), getAllMachines);
router.get('/:id', authorizeRoles('Maintenance', 'Admin'), getMachineById);
router.post('/', authorizeRoles('Admin'), createMachine);
router.put('/:id', authorizeRoles('Admin'), updateMachine);
router.delete('/:id', authorizeRoles('Admin'), deleteMachine);

module.exports = router;