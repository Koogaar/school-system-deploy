const express = require('express');
const router = express.Router();
const studentPortalController = require('../controllers/studentPortalController');

router.post('/login', studentPortalController.loginWithRollNumber);
router.get('/dashboard/:rollNumber', studentPortalController.getStudentDashboard);

module.exports = router;
