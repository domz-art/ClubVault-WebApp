const express = require('express');
const router = express.Router();
const event = require('../controllers/eventController');
const availability = require('../controllers/availabilityController');
const attendance = require('../controllers/attendanceController');
const result = require('../controllers/resultController');
const verifyToken = require('../middlewares/verifyToken');
const verifyCsrf = require('../middlewares/verifyCsrf');
const authorizeRoles = require('../middlewares/authorizeRoles');

const staffOnly = [verifyToken, authorizeRoles('coach', 'admin')];
const playerOnly = [verifyToken, authorizeRoles('player')];

router.get('/', verifyToken, event.listEvents);
router.get('/:id', verifyToken, event.getEvent);
router.post('/', staffOnly, verifyCsrf, event.createEvent);
router.put('/:id', staffOnly, verifyCsrf, event.updateEvent);
router.delete('/:id', staffOnly, verifyCsrf, event.deleteEvent);

router.put('/:id/availability', playerOnly, verifyCsrf, availability.saveAvailability);
router.get('/:id/availability', staffOnly, availability.listAvailability);

router.put('/:id/attendance', staffOnly, verifyCsrf, attendance.saveAttendance);
router.get('/:id/attendance', staffOnly, attendance.listAttendance);

router.put('/:id/result', staffOnly, verifyCsrf, result.saveResult);

module.exports = router;
