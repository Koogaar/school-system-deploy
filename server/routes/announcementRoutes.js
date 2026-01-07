const express = require('express');
const router = express.Router();
const announcementsController = require('../controllers/announcementsController');

router.post('/', announcementsController.createAnnouncement);
router.get('/school/:schoolId', announcementsController.getAnnouncements);
router.delete('/:id', announcementsController.deleteAnnouncement);

module.exports = router;
