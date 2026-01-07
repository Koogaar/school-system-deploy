const express = require('express');
const router = express.Router();
const studentsController = require('../controllers/studentsController');

router.get('/school/:schoolId', studentsController.getStudentsBySchool);
router.post('/', studentsController.createStudent);
router.put('/:id', studentsController.updateStudent);
router.delete('/:id', studentsController.deleteStudent);

module.exports = router;
