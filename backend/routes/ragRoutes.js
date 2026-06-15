const express = require('express');
const router = express.Router();
const ragController = require('../controllers/ragController');
const { authorizeRoles } = require('../middleware/auth');

router.post('/query', ragController.query);
router.post('/upload', authorizeRoles('admin'), ragController.uploadDocument);
router.get('/logs', authorizeRoles('admin', 'hr'), ragController.getQueryLogs);

module.exports = router;
