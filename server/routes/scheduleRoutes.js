const express = require('express');
const router = express.Router();
const schedulesController = require('../controllers/schedulesController');

router.get('/', schedulesController.getSchedules);
router.post('/', schedulesController.saveSchedules);

module.exports = router;
