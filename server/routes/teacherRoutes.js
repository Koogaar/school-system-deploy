const express = require('express');
const router = express.Router();
const teachersController = require('../controllers/teachersController');

router.get('/school/:schoolId', teachersController.getTeachersBySchool);
router.post('/', teachersController.createTeacher);
router.put('/:id', teachersController.updateTeacher);
router.delete('/:id', teachersController.deleteTeacher);

module.exports = router;
