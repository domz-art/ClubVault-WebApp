const express = require('express');
const router = express.Router();
const attendance = require('../controllers/attendanceController');
const verifyToken = require('../middlewares/verifyToken');
const authorizeRoles = require('../middlewares/authorizeRoles');

router.get('/summary', verifyToken, authorizeRoles('coach', 'admin'), attendance.getSummary);
router.get('/me', verifyToken, authorizeRoles('player'), attendance.getMySummary);

module.exports = router;
