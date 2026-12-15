const express = require('express');
const router = express.Router();
const { listResults } = require('../controllers/resultController');
const verifyToken = require('../middlewares/verifyToken');

router.get('/', verifyToken, listResults);

module.exports = router;
