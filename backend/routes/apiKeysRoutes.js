const express = require('express');
const router = express.Router();
const apiKeysController = require('../controllers/apiKeysController');
const { authorizeRoles } = require('../middleware/auth');

// Protect all routes: only admin can manage API keys
router.use(authorizeRoles('admin'));

router.get('/', apiKeysController.getKeys);
router.post('/', apiKeysController.addKey);
router.put('/:id/active', apiKeysController.toggleActive);
router.delete('/:id', apiKeysController.deleteKey);

module.exports = router;
