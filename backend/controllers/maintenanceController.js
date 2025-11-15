const MaintenanceLog = require('../models/MaintenanceLog');
const Machine = require('../models/Machine');

const getAllMaintenanceLogs = async (req, res) => {
  try {
    const { machineId } = req.query;
    let query = {};
    
    if (machineId) {
      query.machineId = machineId;
    }

    const logs = await MaintenanceLog.find(query)
      .populate('machineId', 'name code location')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: logs
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

const getMaintenanceLogById = async (req, res) => {
  try {
    const log = await MaintenanceLog.findById(req.params.id)
      .populate('machineId', 'name code location');
    
    if (!log) {
      return res.status(404).json({
        success: false,
        message: 'Maintenance log not found'
      });
    }

    res.json({
      success: true,
      data: log
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

const createMaintenanceLog = async (req, res) => {
  try {
    // Verify machine exists
    const machine = await Machine.findById(req.body.machineId);
    if (!machine) {
      return res.status(404).json({
        success: false,
        message: 'Machine not found'
      });
    }

    const log = new MaintenanceLog(req.body);
    await log.save();

    // Update machine status if maintenance is in progress
    if (req.body.status === 'In Progress') {
      await Machine.findByIdAndUpdate(req.body.machineId, {
        status: 'Under Maintenance'
      });
    }

    const populatedLog = await MaintenanceLog.findById(log._id)
      .populate('machineId', 'name code location');

    res.status(201).json({
      success: true,
      message: 'Maintenance log created successfully',
      data: populatedLog
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

const updateMaintenanceLog = async (req, res) => {
  try {
    const log = await MaintenanceLog.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('machineId', 'name code location');

    if (!log) {
      return res.status(404).json({
        success: false,
        message: 'Maintenance log not found'
      });
    }

    // Update machine status based on maintenance status
    if (req.body.status === 'Closed') {
      await Machine.findByIdAndUpdate(log.machineId._id, {
        status: 'Active'
      });
    } else if (req.body.status === 'In Progress') {
      await Machine.findByIdAndUpdate(log.machineId._id, {
        status: 'Under Maintenance'
      });
    }

    res.json({
      success: true,
      message: 'Maintenance log updated successfully',
      data: log
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

const deleteMaintenanceLog = async (req, res) => {
  try {
    const log = await MaintenanceLog.findByIdAndDelete(req.params.id);
    if (!log) {
      return res.status(404).json({
        success: false,
        message: 'Maintenance log not found'
      });
    }

    res.json({
      success: true,
      message: 'Maintenance log deleted successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

const getMaintenanceHistory = async (req, res) => {
  try {
    const { machineId } = req.params;
    
    const machine = await Machine.findById(machineId);
    if (!machine) {
      return res.status(404).json({
        success: false,
        message: 'Machine not found'
      });
    }

    const history = await MaintenanceLog.find({ machineId })
      .sort({ maintenanceDate: -1 });

    res.json({
      success: true,
      data: {
        machine,
        history
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getAllMaintenanceLogs,
  getMaintenanceLogById,
  createMaintenanceLog,
  updateMaintenanceLog,
  deleteMaintenanceLog,
  getMaintenanceHistory
};