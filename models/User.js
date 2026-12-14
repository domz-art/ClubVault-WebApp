const { run, get } = require('../db');
const { encrypt } = require('../encryption');

function createUser(fullName, email, passwordHash, role = 'player') {
  return run(
    'INSERT INTO USER (FULL_NAME, EMAIL, PASSWORD_HASH, ROLE, INJURY_STATUS) VALUES (?, ?, ?, ?, ?)',
    [fullName, email, passwordHash, role, encrypt('fit')]
  );
}

function findByEmail(email) {
  return get('SELECT * FROM USER WHERE EMAIL = ?', [email]);
}

function findById(id) {
  return get('SELECT * FROM USER WHERE ID = ?', [id]);
}

function addFailedAttempt(id) {
  return run('UPDATE USER SET FAILED_ATTEMPTS = FAILED_ATTEMPTS + 1 WHERE ID = ?', [id]);
}

function lockAccount(id, lockedUntil) {
  return run('UPDATE USER SET LOCKED_UNTIL = ? WHERE ID = ?', [lockedUntil, id]);
}

function resetFailedAttempts(id) {
  return run('UPDATE USER SET FAILED_ATTEMPTS = 0, LOCKED_UNTIL = NULL WHERE ID = ?', [id]);
}

function raiseSessionVersion(id) {
  return run('UPDATE USER SET SESSION_VERSION = SESSION_VERSION + 1 WHERE ID = ?', [id]);
}

module.exports = {
  createUser,
  findByEmail,
  findById,
  addFailedAttempt,
  lockAccount,
  resetFailedAttempts,
  raiseSessionVersion,
};