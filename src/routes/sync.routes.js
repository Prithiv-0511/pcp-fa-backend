const express = require('express');
const router = express.Router();
const { syncData } = require('../controllers/sync.controller');

router.post('/', syncData);

module.exports = router;
