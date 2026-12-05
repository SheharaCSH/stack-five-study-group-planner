const express = require('express');
const { register, login, getMe, updateMe, changePassword, deleteMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/me', protect, updateMe);
router.put('/me/password', protect, changePassword);
router.delete('/me', protect, deleteMe);

module.exports = router;
