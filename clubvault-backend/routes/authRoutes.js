const express = require('express');
const router = express.Router();
const { signup, login, logout, me } = require('../controllers/authController');
const verifyToken = require('../middlewares/verifyToken');
const verifyCsrf = require('../middlewares/verifyCsrf');

router.post('/signup', signup);
router.post('/login', login);
router.post('/logout', verifyToken, verifyCsrf, logout);
router.get('/me', verifyToken, me);

module.exports = router;