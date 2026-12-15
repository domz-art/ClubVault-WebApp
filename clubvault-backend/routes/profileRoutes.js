const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, changePassword } = require('../controllers/profileController');
const verifyToken = require('../middlewares/verifyToken');
const verifyCsrf = require('../middlewares/verifyCsrf');

router.get('/', verifyToken, getProfile);
router.put('/', verifyToken, verifyCsrf, updateProfile);
router.put('/password', verifyToken, verifyCsrf, changePassword);

module.exports = router;
