const express = require('express');
const router = express.Router();
const { getIssueAnalytics, getProjectAnalytics, getDeveloperAnalytics } = require('../controllers/analytics.controller');
const auth = require('../middleware/auth');

router.get('/issues', auth, getIssueAnalytics);
router.get('/projects', auth, getProjectAnalytics);
router.get('/developers', auth, getDeveloperAnalytics);

module.exports = router;
