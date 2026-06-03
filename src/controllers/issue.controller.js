const Issue = require('../models/Issue');
const User = require('../models/User');
const Project = require('../models/Project');

const createIssue = async (req, res) => {
  try {
    const { issueId, title, description, project, assignedTo, reportedBy, priority, severity, status } = req.body;
    if (issueId) {
      const existing = await Issue.findOne({ issueId });
      if (existing) return res.status(400).json({ success: false, message: 'Issue ID already exists' });
    }
    let projectRef = null, assignedRef = null, reportedRef = null;
    if (project) {
      const p = await Project.findOne({ projectId: project });
      if (p) projectRef = p._id;
    }
    if (assignedTo) {
      const u = await User.findOne({ userId: assignedTo });
      if (u) assignedRef = u._id;
    }
    if (reportedBy) {
      const u = await User.findOne({ userId: reportedBy });
      if (u) reportedRef = u._id;
    }
    const issue = await Issue.create({
      issueId: issueId || 'ISS' + Date.now().toString().slice(-4),
      title, description,
      project: projectRef,
      assignedTo: assignedRef,
      reportedBy: reportedRef,
      priority: priority || 'medium',
      severity: severity || 'minor',
      status: status || 'open'
    });
    const populated = await Issue.findById(issue._id).populate('project').populate('assignedTo', '-password').populate('reportedBy', '-password');
    res.status(201).json({ success: true, message: 'Issue created successfully', data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getIssues = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const query = {};

    if (req.query.status) query.status = req.query.status;
    if (req.query.priority) query.priority = req.query.priority;
    if (req.query.severity) query.severity = req.query.severity;
    if (req.query.search) {
      query.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } },
        { issueId: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    const total = await Issue.countDocuments(query);
    const issues = await Issue.find(query).populate('project').populate('assignedTo', '-password').populate('reportedBy', '-password').skip(skip).limit(limit).sort({ createdAt: -1 });

    res.json({ success: true, message: 'Data fetched successfully', page, limit, total, totalPages: Math.ceil(total / limit), data: issues });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getIssueById = async (req, res) => {
  try {
    const issue = await Issue.findOne({ issueId: req.params.issueId }).populate('project').populate('assignedTo', '-password').populate('reportedBy', '-password');
    if (!issue) return res.status(404).json({ success: false, message: 'Issue not found' });
    res.json({ success: true, message: 'Issue fetched successfully', data: issue });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateIssue = async (req, res) => {
  try {
    const issue = await Issue.findOne({ issueId: req.params.issueId });
    if (!issue) return res.status(404).json({ success: false, message: 'Issue not found' });

    const updates = { ...req.body };
    if (updates.assignedTo) {
      const u = await User.findOne({ userId: updates.assignedTo });
      updates.assignedTo = u ? u._id : issue.assignedTo;
    }
    if (updates.reportedBy) {
      const u = await User.findOne({ userId: updates.reportedBy });
      updates.reportedBy = u ? u._id : issue.reportedBy;
    }
    if (updates.project) {
      const p = await Project.findOne({ projectId: updates.project });
      updates.project = p ? p._id : issue.project;
    }

    const updated = await Issue.findOneAndUpdate({ issueId: req.params.issueId }, updates, { new: true }).populate('project').populate('assignedTo', '-password').populate('reportedBy', '-password');
    res.json({ success: true, message: 'Issue updated successfully', data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteIssue = async (req, res) => {
  try {
    const issue = await Issue.findOneAndDelete({ issueId: req.params.issueId });
    if (!issue) return res.status(404).json({ success: false, message: 'Issue not found' });
    res.json({ success: true, message: 'Issue deleted successfully', data: issue });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const assignIssue = async (req, res) => {
  try {
    const issue = await Issue.findOne({ issueId: req.params.issueId });
    if (!issue) return res.status(404).json({ success: false, message: 'Issue not found' });

    const user = await User.findOne({ userId: req.body.assignedTo });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    issue.assignedTo = user._id;
    await issue.save();

    const populated = await Issue.findById(issue._id).populate('project').populate('assignedTo', '-password').populate('reportedBy', '-password');
    res.json({ success: true, message: 'Issue assigned successfully', data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateIssueStatus = async (req, res) => {
  try {
    const issue = await Issue.findOne({ issueId: req.params.issueId });
    if (!issue) return res.status(404).json({ success: false, message: 'Issue not found' });

    const previousStatus = issue.status;
    issue.status = req.body.status;
    await issue.save();

    res.json({
      success: true,
      message: 'Issue status updated successfully',
      data: { issueId: issue.issueId, previousStatus, newStatus: issue.status }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createIssue, getIssues, getIssueById, updateIssue, deleteIssue, assignIssue, updateIssueStatus };
