const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leaveController');
const { authorizeRoles } = require('../middleware/auth');

// Apply a leave (create)
router.post('/', leaveController.applyLeave);

// Get all leaves
router.get('/', leaveController.getAllLeaves);

// Update leave status (Admin, HR, Manager only)
router.put('/:id', authorizeRoles('admin', 'hr', 'manager'), leaveController.updateLeave);

module.exports = router;
