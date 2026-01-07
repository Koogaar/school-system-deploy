const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');

router.get('/', attendanceController.getAttendanceByClass);
router.post('/mark', attendanceController.markAttendance);
router.post('/bulk', attendanceController.bulkMarkAttendance);

module.exports = router;
