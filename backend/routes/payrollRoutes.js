const express = require('express');
const router = express.Router();
const payrollController = require('../controllers/payrollController');
const { authorizeRoles } = require('../middleware/auth');

// Create payroll record (Admin/HR only)
router.post('/', authorizeRoles('admin', 'hr'), payrollController.createPayroll);

// Get all payroll records
router.get('/', payrollController.getAllPayrolls);

// Get quarterly report (Admin/HR only)
router.get('/quarterly', authorizeRoles('admin', 'hr'), payrollController.getQuarterlyReport);

module.exports = router;
