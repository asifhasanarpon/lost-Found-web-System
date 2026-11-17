const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', authController.getMe);
router.post('/logout', authController.logout);
router.post('/demo/:role', authController.demoLogin);

module.exports = router;
