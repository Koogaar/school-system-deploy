const express = require('express');
const router = express.Router();
const parentController = require('../controllers/parentController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.get('/children', parentController.getChildren);

module.exports = router;
