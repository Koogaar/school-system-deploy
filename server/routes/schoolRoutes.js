const express = require('express');
const router = express.Router();
const schoolsController = require('../controllers/schoolsController');

// TODO: Add middleware to restrict these routes to Super Admin
router.post('/', schoolsController.createSchool);
router.get('/', schoolsController.getAllSchools);
router.get('/:id', schoolsController.getSchoolById);
router.put('/:id', schoolsController.updateSchool);
router.delete('/:id', schoolsController.deleteSchool);

module.exports = router;
