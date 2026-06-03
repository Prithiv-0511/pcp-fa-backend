const express = require('express');
const router = express.Router();
const { createProject, getProjects, getProjectById, updateProject, deleteProject } = require('../controllers/project.controller');
const { validateProject } = require('../validations/project.validation');
const auth = require('../middleware/auth');

router.post('/', auth, validateProject, createProject);
router.get('/', auth, getProjects);
router.get('/:projectId', auth, getProjectById);
router.patch('/:projectId', auth, updateProject);
router.delete('/:projectId', auth, deleteProject);

module.exports = router;
