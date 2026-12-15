const express = require('express');
const router = express.Router();
const { listNotes, createNote } = require('../controllers/noteController');
const verifyToken = require('../middlewares/verifyToken');
const verifyCsrf = require('../middlewares/verifyCsrf');
const authorizeRoles = require('../middlewares/authorizeRoles');

router.get('/', verifyToken, listNotes);
router.post('/', verifyToken, authorizeRoles('coach', 'admin'), verifyCsrf, createNote);

module.exports = router;
