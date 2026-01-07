const express = require('express');
const router = express.Router();
const classesController = require('../controllers/classesController');

router.get('/school/:schoolId', classesController.getClassesBySchool);
router.get('/teacher/:teacherId', classesController.getClassesByTeacher);
router.post('/', classesController.createClass);
router.put('/:id', classesController.updateClass);
router.delete('/:id', classesController.deleteClass);

module.exports = router;
