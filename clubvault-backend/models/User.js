const { run, get, all } = require('../db');
const { encrypt, decrypt } = require('../encryption');

function toProfile(row) {
  return {
    id: row.ID,
    fullName: row.FULL_NAME,
    email: row.EMAIL,
    role: row.ROLE,
    isActive: row.IS_ACTIVE === 1,
    phone: decrypt(row.PHONE),
    dateOfBirth: decrypt(row.DATE_OF_BIRTH),
    position: row.POSITION,
    shirtNumber: row.SHIRT_NUMBER,
    currentClub: row.CURRENT_CLUB,
    calledUp: row.CALLED_UP === 1,
    injuryStatus: decrypt(row.INJURY_STATUS),
    createdAt: row.CREATED_AT,
  };
}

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

function updateOwnProfile(id, fullName, phone, dateOfBirth, currentClub) {
  return run(
    'UPDATE USER SET FULL_NAME = ?, PHONE = ?, DATE_OF_BIRTH = ?, CURRENT_CLUB = ? WHERE ID = ?',
    [fullName, encrypt(phone), encrypt(dateOfBirth), currentClub, id]
  );
}

function updatePassword(id, passwordHash) {
  return run(
    'UPDATE USER SET PASSWORD_HASH = ?, SESSION_VERSION = SESSION_VERSION + 1 WHERE ID = ?',
    [passwordHash, id]
  );
}

function toAccount(row) {
  return {
    id: row.ID,
    fullName: row.FULL_NAME,
    email: row.EMAIL,
    role: row.ROLE,
    isActive: row.IS_ACTIVE === 1,
    createdAt: row.CREATED_AT,
  };
}

function listUsers() {
  return all('SELECT * FROM USER ORDER BY ID');
}

function updateAccount(id, fullName, email) {
  return run('UPDATE USER SET FULL_NAME = ?, EMAIL = ? WHERE ID = ?', [fullName, email, id]);
}

function updateRole(id, role) {
  return run('UPDATE USER SET ROLE = ? WHERE ID = ?', [role, id]);
}

function updateStatus(id, isActive) {
  return run('UPDATE USER SET IS_ACTIVE = ? WHERE ID = ?', [isActive ? 1 : 0, id]);
}

module.exports = {
  toProfile,
  createUser,
  findByEmail,
  findById,
  addFailedAttempt,
  lockAccount,
  resetFailedAttempts,
  raiseSessionVersion,
  updateOwnProfile,
  updatePassword,
  toAccount,
  listUsers,
  updateAccount,
  updateRole,
  updateStatus,
};
