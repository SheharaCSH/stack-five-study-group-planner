const express = require('express');
const { getUsers } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.get('/', protect, getUsers); // signed-in users only

module.exports = router;
