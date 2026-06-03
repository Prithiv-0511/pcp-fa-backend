const express = require('express');
const router = express.Router();
const { createIssue, getIssues, getIssueById, updateIssue, deleteIssue, assignIssue, updateIssueStatus } = require('../controllers/issue.controller');
const { validateIssue, validateIssueStatus, validateIssueAssign } = require('../validations/issue.validation');
const auth = require('../middleware/auth');

router.post('/', auth, validateIssue, createIssue);
router.get('/', auth, getIssues);
router.get('/:issueId', auth, getIssueById);
router.patch('/:issueId', auth, updateIssue);
router.delete('/:issueId', auth, deleteIssue);
router.patch('/:issueId/assign', auth, validateIssueAssign, assignIssue);
router.patch('/:issueId/status', auth, validateIssueStatus, updateIssueStatus);

module.exports = router;
