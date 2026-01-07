const express = require('express');
const router = express.Router();
const gradesController = require('../controllers/gradesController');

router.post('/', gradesController.addGrade);
router.post('/bulk', gradesController.saveBulkGrades);
router.get('/student/:studentId', gradesController.getGradesByStudent);
router.get('/class/:classId', gradesController.getGradesByClass);

module.exports = router;
