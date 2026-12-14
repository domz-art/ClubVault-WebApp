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

module.exports = { createUser, findByEmail };