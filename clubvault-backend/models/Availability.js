const { run, get, all } = require('../db');
const { encrypt, decrypt } = require('../encryption');

function findAnswer(eventId, playerId) {
  return get('SELECT * FROM AVAILABILITY WHERE EVENT_ID = ? AND PLAYER_ID = ?', [eventId, playerId]);
}

function insertAnswer(eventId, playerId, status, reason, updatedAt) {
  return run(
    'INSERT INTO AVAILABILITY (EVENT_ID, PLAYER_ID, STATUS, REASON, UPDATED_AT) VALUES (?, ?, ?, ?, ?)',
    [eventId, playerId, status, encrypt(reason), updatedAt]
  );
}

function updateAnswer(eventId, playerId, status, reason, updatedAt) {
  return run(
    'UPDATE AVAILABILITY SET STATUS = ?, REASON = ?, UPDATED_AT = ? WHERE EVENT_ID = ? AND PLAYER_ID = ?',
    [status, encrypt(reason), updatedAt, eventId, playerId]
  );
}

async function listForPlayer(playerId) {
  const rows = await all(
    'SELECT EVENT_ID AS eventId, STATUS AS status, REASON AS reason, UPDATED_AT AS updatedAt FROM AVAILABILITY WHERE PLAYER_ID = ?',
    [playerId]
  );
  return rows.map((row) => ({ ...row, reason: decrypt(row.reason) }));
}

async function listForEvent(eventId) {
  const rows = await all(
    `SELECT U.ID AS playerId, U.FULL_NAME AS fullName, U.POSITION AS position, U.SHIRT_NUMBER AS shirtNumber,
            A.STATUS AS status, A.REASON AS reason, A.UPDATED_AT AS updatedAt
     FROM USER U
     LEFT JOIN AVAILABILITY A ON A.PLAYER_ID = U.ID AND A.EVENT_ID = ?
     WHERE U.ROLE = 'player' AND U.CALLED_UP = 1 AND U.IS_ACTIVE = 1
     ORDER BY U.FULL_NAME`,
    [eventId]
  );
  return rows.map((row) => ({ ...row, status: row.status || 'no response', reason: decrypt(row.reason) }));
}

async function countAvailable(eventId) {
  const row = await get(
    `SELECT COUNT(*) AS total
     FROM AVAILABILITY A
     JOIN USER U ON U.ID = A.PLAYER_ID
     WHERE A.EVENT_ID = ? AND A.STATUS = 'available' AND U.ROLE = 'player' AND U.CALLED_UP = 1 AND U.IS_ACTIVE = 1`,
    [eventId]
  );
  return row.total;
}

module.exports = { findAnswer, insertAnswer, updateAnswer, listForPlayer, listForEvent, countAvailable };
