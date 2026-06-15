const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const { authorizeRoles } = require('../middleware/auth');

// Create employee (Admin/HR only)
router.post('/', authorizeRoles('admin', 'hr'), employeeController.createEmployee);

// Get all employees (Admin/HR/Manager only)
router.get('/', authorizeRoles('admin', 'hr', 'manager'), employeeController.getAllEmployees);

// Get employee by ID
router.get('/:id', employeeController.getEmployeeById);

// Update employee (Admin/HR only)
router.put('/:id', authorizeRoles('admin', 'hr'), employeeController.updateEmployee);

// Delete employee (Admin/HR only)
router.delete('/:id', authorizeRoles('admin', 'hr'), employeeController.deleteEmployee);

module.exports = router;
