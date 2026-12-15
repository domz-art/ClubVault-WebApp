const express = require('express');
const router = express.Router();
const player = require('../controllers/playerController');
const verifyToken = require('../middlewares/verifyToken');
const verifyCsrf = require('../middlewares/verifyCsrf');
const authorizeRoles = require('../middlewares/authorizeRoles');

const staffOnly = [verifyToken, authorizeRoles('coach', 'admin')];

router.get('/', staffOnly, player.listPlayers);
router.get('/:id', staffOnly, player.getPlayer);
router.put('/:id', staffOnly, verifyCsrf, player.updatePlayer);
router.put('/:id/call-up', staffOnly, verifyCsrf, player.callUp);
router.put('/:id/drop', staffOnly, verifyCsrf, player.drop);
router.put('/:id/injury-status', staffOnly, verifyCsrf, player.setInjuryStatus);

module.exports = router;
