const express = require('express');
const router = express.Router();
const admin = require('../controllers/adminController');
const verifyToken = require('../middlewares/verifyToken');
const verifyCsrf = require('../middlewares/verifyCsrf');
const authorizeRoles = require('../middlewares/authorizeRoles');

const adminOnly = [verifyToken, authorizeRoles('admin')];

router.get('/users', adminOnly, admin.listUsers);
router.post('/users', adminOnly, verifyCsrf, admin.createUser);
router.put('/users/:id', adminOnly, verifyCsrf, admin.updateUser);
router.put('/users/:id/role', adminOnly, verifyCsrf, admin.updateRole);
router.put('/users/:id/status', adminOnly, verifyCsrf, admin.updateStatus);
router.get('/logs', adminOnly, admin.listLogs);

module.exports = router;
