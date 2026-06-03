const mongoose = require('mongoose');
const User = require('../models/User');
const Project = require('../models/Project');
const Issue = require('../models/Issue');
const Comment = require('../models/Comment');

const getHealth = async (req, res) => {
  try {
    const dbState = mongoose.connection.readyState;
    const isConnected = dbState === 1;
    const userCount = isConnected ? await User.countDocuments() : 0;
    const projectCount = isConnected ? await Project.countDocuments() : 0;
    const issueCount = isConnected ? await Issue.countDocuments() : 0;
    const commentCount = isConnected ? await Comment.countDocuments() : 0;
    const documentCount = userCount + projectCount + issueCount + commentCount;

    res.json({
      success: true,
      message: isConnected ? 'Database connected successfully' : 'Database not connected',
      data: {
        database: isConnected ? 'connected' : 'disconnected',
        documentCount
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getHealth };
