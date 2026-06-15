const express = require('express');
const router = express.Router();
const departmentController = require('../controllers/departmentController');

// GET /api/departments - list all departments
router.get('/', departmentController.getAllDepartments);
router.post('/', departmentController.createDepartment);

module.exports = router;
