const express = require('express');
const router = express.Router();
const { sendContactMessage, getContactStats } = require('../controllers/contactController');

router.get('/stats', getContactStats);
router.post('/:id', sendContactMessage);

module.exports = router;
