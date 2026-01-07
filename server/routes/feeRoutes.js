const express = require('express');
const router = express.Router();
const feesController = require('../controllers/feesController');

router.get('/school/:schoolId', feesController.getFeesBySchool);
router.post('/', feesController.createFee);
router.put('/:id', feesController.updateFee);
router.delete('/:id', feesController.deleteFee);

module.exports = router;
