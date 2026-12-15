const express = require('express');
const router = express.Router();
const { sendFeedback, listMyFeedback } = require('../controllers/feedbackController');
const verifyToken = require('../middlewares/verifyToken');
const verifyCsrf = require('../middlewares/verifyCsrf');
const authorizeRoles = require('../middlewares/authorizeRoles');

router.post('/', verifyToken, authorizeRoles('coach', 'admin'), verifyCsrf, sendFeedback);
router.get('/', verifyToken, authorizeRoles('player'), listMyFeedback);

module.exports = router;
