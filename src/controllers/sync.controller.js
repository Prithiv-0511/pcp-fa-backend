const { getAuthToken, fetchDataset } = require('../services/datasetService');
const User = require('../models/User');
const Project = require('../models/Project');
const Issue = require('../models/Issue');
const Comment = require('../models/Comment');

const syncData = async (req, res) => {
  try {
    // 1. Get JWT token
    let token, dataUrl;
    try {
      const authData = await getAuthToken();
      token = authData.token;
      dataUrl = authData.dataUrl;
    } catch (error) {
      return res.status(401).json({ success: false, message: error.message });
    }

    // 2. Fetch dataset
    let dataset = [];
    try {
      dataset = await fetchDataset(token, dataUrl);
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }

    if (!Array.isArray(dataset)) {
      dataset = [];
    }

    let totalFetched = dataset.length;
    let inserted = 0;
    let duplicates = 0;
    let rejected = 0;

    // Process records
    for (const record of dataset) {
      try {
        if (!record || !record.type) {
          rejected++;
          continue;
        }

        const type = record.type.toLowerCase();

        if (type === 'user') {
          // Normalize & Validate
          if (!record.userId || !record.name || !record.email) {
            rejected++;
            continue;
          }
          const email = record.email.trim().toLowerCase();
          
          // Remove duplicates
          const exists = await User.findOne({ userId: record.userId });
          if (exists) {
            duplicates++;
            continue;
          }

          // Save to MongoDB
          await User.create({
            userId: record.userId,
            name: record.name.trim(),
            email: email,
            password: record.password || 'default123',
            role: record.role || 'developer',
            department: record.department || '',
            status: record.status || 'active'
          });
          inserted++;

        } else if (type === 'project') {
          if (!record.projectId || !record.title || !record.category) {
            rejected++;
            continue;
          }

          const exists = await Project.findOne({ projectId: record.projectId });
          if (exists) {
            duplicates++;
            continue;
          }

          let ownerRef = null;
          if (record.owner) {
            const u = await User.findOne({ userId: record.owner });
            if (u) ownerRef = u._id;
          }
          let memberRefs = [];
          if (record.members && Array.isArray(record.members)) {
            const users = await User.find({ userId: { $in: record.members } });
            memberRefs = users.map(u => u._id);
          }

          await Project.create({
            projectId: record.projectId,
            title: record.title.trim(),
            category: record.category.trim(),
            description: record.description || '',
            owner: ownerRef,
            members: memberRefs,
            status: record.status || 'active',
            startDate: record.startDate || new Date()
          });
          inserted++;

        } else if (type === 'issue') {
          if (!record.issueId || !record.title) {
            rejected++;
            continue;
          }

          const exists = await Issue.findOne({ issueId: record.issueId });
          if (exists) {
            duplicates++;
            continue;
          }

          let projectRef = null;
          if (record.project) {
            const p = await Project.findOne({ projectId: record.project });
            if (p) projectRef = p._id;
          }
          let assignedRef = null, reportedRef = null;
          if (record.assignedTo) {
            const u = await User.findOne({ userId: record.assignedTo });
            if (u) assignedRef = u._id;
          }
          if (record.reportedBy) {
            const u = await User.findOne({ userId: record.reportedBy });
            if (u) reportedRef = u._id;
          }

          const validPriorities = ['low', 'medium', 'high'];
          const validSeverities = ['minor', 'major', 'critical'];
          const validStatuses = ['open', 'in-progress', 'testing', 'resolved', 'closed'];

          await Issue.create({
            issueId: record.issueId,
            title: record.title.trim(),
            description: record.description || '',
            project: projectRef,
            assignedTo: assignedRef,
            reportedBy: reportedRef,
            priority: validPriorities.includes(record.priority) ? record.priority : 'medium',
            severity: validSeverities.includes(record.severity) ? record.severity : 'minor',
            status: validStatuses.includes(record.status) ? record.status : 'open'
          });
          inserted++;

        } else if (type === 'comment') {
          if (!record.commentId || !record.message) {
            rejected++;
            continue;
          }

          const exists = await Comment.findOne({ commentId: record.commentId });
          if (exists) {
            duplicates++;
            continue;
          }

          let issueRef = null, userRef = null;
          if (record.issue) {
            const i = await Issue.findOne({ issueId: record.issue });
            if (i) issueRef = i._id;
          }
          if (record.user) {
            const u = await User.findOne({ userId: record.user });
            if (u) userRef = u._id;
          }

          await Comment.create({
            commentId: record.commentId,
            issue: issueRef,
            user: userRef,
            message: record.message.trim()
          });
          inserted++;

        } else {
          rejected++;
        }
      } catch (err) {
        // MongoDB insertion errors or validation failures
        rejected++;
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Dataset synchronized successfully',
      data: {
        totalFetched,
        inserted,
        duplicates,
        rejected
      }
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Internal server error during synchronization'
    });
  }
};

module.exports = { syncData };
