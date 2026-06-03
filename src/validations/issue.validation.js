const { body, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array()[0].msg });
  }
  next();
};

const validateIssue = [
  body('title').notEmpty().withMessage('Title is required'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Priority must be low, medium, or high'),
  body('severity').optional().isIn(['minor', 'major', 'critical']).withMessage('Severity must be minor, major, or critical'),
  body('status').optional().isIn(['open', 'in-progress', 'testing', 'resolved', 'closed']).withMessage('Invalid status'),
  handleValidationErrors
];

const validateIssueStatus = [
  body('status').isIn(['open', 'in-progress', 'testing', 'resolved', 'closed']).withMessage('Invalid status'),
  handleValidationErrors
];

const validateIssueAssign = [
  body('assignedTo').notEmpty().withMessage('assignedTo userId is required'),
  handleValidationErrors
];

module.exports = { validateIssue, validateIssueStatus, validateIssueAssign };
