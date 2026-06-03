const Project = require('../models/Project');
const User = require('../models/User');

const createProject = async (req, res) => {
  try {
    const { projectId, title, category, description, owner, members, status, startDate } = req.body;
    const existing = await Project.findOne({ projectId });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Project ID already exists' });
    }
    let ownerRef = null;
    if (owner) {
      const ownerUser = await User.findOne({ userId: owner });
      if (ownerUser) ownerRef = ownerUser._id;
    }
    let memberRefs = [];
    if (members && members.length > 0) {
      const memberUsers = await User.find({ userId: { $in: members } });
      memberRefs = memberUsers.map(u => u._id);
    }
    const project = await Project.create({
      projectId: projectId || 'PRJ' + Date.now().toString().slice(-4),
      title, category, description,
      owner: ownerRef,
      members: memberRefs,
      status: status || 'active',
      startDate: startDate || new Date()
    });
    const populated = await Project.findById(project._id).populate('owner', '-password').populate('members', '-password');
    res.status(201).json({ success: true, message: 'Project created successfully', data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getProjects = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const query = {};

    if (req.query.status) query.status = { $regex: new RegExp(`^${req.query.status}$`, 'i') };
    if (req.query.category) query.category = { $regex: req.query.category, $options: 'i' };

    if (req.query.owner) {
      const ownerUser = await User.findOne({ name: { $regex: req.query.owner, $options: 'i' } });
      if (ownerUser) query.owner = ownerUser._id;
      else query.owner = null;
    }

    if (req.query.search) {
      query.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } },
        { projectId: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    const total = await Project.countDocuments(query);
    const projects = await Project.find(query).populate('owner', '-password').populate('members', '-password').skip(skip).limit(limit).sort({ createdAt: -1 });

    res.json({ success: true, message: 'Data fetched successfully', page, limit, total, totalPages: Math.ceil(total / limit), data: projects });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getProjectById = async (req, res) => {
  try {
    const project = await Project.findOne({ projectId: req.params.projectId }).populate('owner', '-password').populate('members', '-password');
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
    res.json({ success: true, message: 'Project fetched successfully', data: project });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateProject = async (req, res) => {
  try {
    const project = await Project.findOne({ projectId: req.params.projectId });
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

    const updates = { ...req.body };
    if (updates.owner) {
      const ownerUser = await User.findOne({ userId: updates.owner });
      updates.owner = ownerUser ? ownerUser._id : project.owner;
    }
    if (updates.members) {
      const memberUsers = await User.find({ userId: { $in: updates.members } });
      updates.members = memberUsers.map(u => u._id);
    }

    const updated = await Project.findOneAndUpdate({ projectId: req.params.projectId }, updates, { new: true }).populate('owner', '-password').populate('members', '-password');
    res.json({ success: true, message: 'Project updated successfully', data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteProject = async (req, res) => {
  try {
    const project = await Project.findOneAndDelete({ projectId: req.params.projectId });
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
    res.json({ success: true, message: 'Project deleted successfully', data: project });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createProject, getProjects, getProjectById, updateProject, deleteProject };
