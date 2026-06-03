const express = require('express');
const router = express.Router();
const { createComment, getComments, getCommentById, deleteComment } = require('../controllers/comment.controller');
const { validateComment } = require('../validations/comment.validation');
const auth = require('../middleware/auth');

router.post('/', auth, validateComment, createComment);
router.get('/', auth, getComments);
router.get('/:commentId', auth, getCommentById);
router.delete('/:commentId', auth, deleteComment);

module.exports = router;
