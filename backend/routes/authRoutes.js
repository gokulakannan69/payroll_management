const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const cookieParser = require('cookie-parser');

// Ensure cookies are parsed for refresh token handling
router.use(cookieParser());

router.post('/register', authController.register); // Admin-only, role check in controller or route guard
router.post('/login', authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);

module.exports = router;
