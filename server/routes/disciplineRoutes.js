const express = require('express');
const router = express.Router();
const disciplineController = require('../controllers/disciplineController');
const authMiddleware = require('../middleware/auth');

// All routes require authentication
router.use(authMiddleware);

// Get records by school (for admin/teacher view)
router.get('/school/:schoolId', disciplineController.getRecordsBySchool);

// Get records by student (for parent portal)
router.get('/student/:studentId', disciplineController.getRecordsByStudent);

// Create new record (teachers and admins)
router.post('/', disciplineController.createRecord);

// Update record (school admins only - permission check in controller)
router.put('/:id', disciplineController.updateRecord);

// Delete record (school admins only - permission check in controller)
router.delete('/:id', disciplineController.deleteRecord);

module.exports = router;
