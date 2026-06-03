const express = require('express');
const router = express.Router();
const { getUsers, getUserById } = require('../controllers/user.controller');
const auth = require('../middleware/auth');

router.get('/', auth, getUsers);
router.get('/:userId', auth, getUserById);

module.exports = router;
