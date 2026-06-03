const Issue = require('../models/Issue');
const Project = require('../models/Project');
const User = require('../models/User');

const getIssueAnalytics = async (req, res) => {
  try {
    const totalIssues = await Issue.countDocuments();
    const openIssues = await Issue.countDocuments({ status: 'open' });
    const inProgressIssues = await Issue.countDocuments({ status: 'in-progress' });
    const testingIssues = await Issue.countDocuments({ status: 'testing' });
    const resolvedIssues = await Issue.countDocuments({ status: 'resolved' });
    const closedIssues = await Issue.countDocuments({ status: 'closed' });

    res.json({
      success: true,
      message: 'Issue analytics fetched successfully',
      data: { totalIssues, openIssues, inProgressIssues, testingIssues, resolvedIssues, closedIssues }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getProjectAnalytics = async (req, res) => {
  try {
    const activeProjects = await Project.countDocuments({ status: 'active' });
    const completedProjects = await Project.countDocuments({ status: 'completed' });
    const archivedProjects = await Project.countDocuments({ status: 'archived' });

    const projects = await Project.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'owner',
          foreignField: '_id',
          as: 'ownerInfo'
        }
      },
      {
        $lookup: {
          from: 'issues',
          localField: '_id',
          foreignField: 'project',
          as: 'issues'
        }
      },
      {
        $project: {
          projectId: 1,
          title: 1,
          owner: { $arrayElemAt: ['$ownerInfo.name', 0] },
          status: 1,
          issueCount: { $size: '$issues' }
        }
      }
    ]);

    res.json({
      success: true,
      message: 'Project analytics fetched successfully',
      data: { activeProjects, completedProjects, archivedProjects, projects }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getDeveloperAnalytics = async (req, res) => {
  try {
    const developers = await User.aggregate([
      {
        $lookup: {
          from: 'issues',
          localField: '_id',
          foreignField: 'assignedTo',
          as: 'assigned'
        }
      },
      {
        $project: {
          userId: 1,
          name: 1,
          assignedIssues: { $size: '$assigned' },
          resolvedIssues: {
            $size: {
              $filter: {
                input: '$assigned',
                as: 'issue',
                cond: { $eq: ['$$issue.status', 'resolved'] }
              }
            }
          }
        }
      },
      { $sort: { resolvedIssues: -1 } }
    ]);

    const highestResolvedDeveloper = developers.length > 0 ? developers[0] : null;

    res.json({
      success: true,
      message: 'Developer analytics fetched successfully',
      data: { highestResolvedDeveloper, developers }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getIssueAnalytics, getProjectAnalytics, getDeveloperAnalytics };
