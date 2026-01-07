const express = require('express');
const router = express.Router();
const subscriptionController = require('../controllers/subscriptionController');
const authMiddleware = require('../middleware/auth');

// Protect all routes with auth
router.use(authMiddleware);

router.get('/school/:schoolId', subscriptionController.getPaymentsBySchool);
router.post('/', subscriptionController.createPayment);
router.put('/:id', subscriptionController.updatePaymentStatus);
router.get('/overdue', subscriptionController.getAllOverdue);
router.get('/', subscriptionController.getAllPayments); // New global route

module.exports = router;
