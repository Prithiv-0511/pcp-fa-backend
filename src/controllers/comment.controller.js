const Comment = require('../models/Comment');
const Issue = require('../models/Issue');
const User = require('../models/User');

const createComment = async (req, res) => {
  try {
    const { commentId, issue, user, message } = req.body;
    let issueRef = null, userRef = null;
    if (issue) {
      const i = await Issue.findOne({ issueId: issue });
      if (i) issueRef = i._id;
    }
    if (user) {
      const u = await User.findOne({ userId: user });
      if (u) userRef = u._id;
    }
    if (!userRef && req.user) userRef = req.user._id;

    const comment = await Comment.create({
      commentId: commentId || 'CMT' + Date.now().toString().slice(-4) + Math.floor(Math.random() * 100),
      issue: issueRef,
      user: userRef,
      message
    });
    const populated = await Comment.findById(comment._id).populate({ path: 'issue' }).populate('user', '-password');
    res.status(201).json({ success: true, message: 'Comment created successfully', data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getComments = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const query = {};

    if (req.query.issueId) {
      const issue = await Issue.findOne({ issueId: req.query.issueId });
      if (issue) query.issue = issue._id;
      else query.issue = null;
    }
    if (req.query.search) {
      query.message = { $regex: req.query.search, $options: 'i' };
    }

    const total = await Comment.countDocuments(query);
    const comments = await Comment.find(query).populate({ path: 'issue' }).populate('user', '-password').skip(skip).limit(limit).sort({ createdAt: -1 });

    res.json({ success: true, message: 'Data fetched successfully', page, limit, total, totalPages: Math.ceil(total / limit), data: comments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getCommentById = async (req, res) => {
  try {
    const comment = await Comment.findOne({ commentId: req.params.commentId }).populate({ path: 'issue' }).populate('user', '-password');
    if (!comment) return res.status(404).json({ success: false, message: 'Comment not found' });
    res.json({ success: true, message: 'Comment fetched successfully', data: comment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findOneAndDelete({ commentId: req.params.commentId });
    if (!comment) return res.status(404).json({ success: false, message: 'Comment not found' });
    res.json({ success: true, message: 'Comment deleted successfully', data: comment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createComment, getComments, getCommentById, deleteComment };
