const { run, get, all } = require('../db');

function findMark(eventId, playerId) {
  return get('SELECT * FROM ATTENDANCE WHERE EVENT_ID = ? AND PLAYER_ID = ?', [eventId, playerId]);
}

function insertMark(eventId, playerId, status, markedBy, markedAt) {
  return run(
    'INSERT INTO ATTENDANCE (EVENT_ID, PLAYER_ID, STATUS, MARKED_BY, MARKED_AT) VALUES (?, ?, ?, ?, ?)',
    [eventId, playerId, status, markedBy, markedAt]
  );
}

function updateMark(eventId, playerId, status, markedBy, markedAt) {
  return run(
    'UPDATE ATTENDANCE SET STATUS = ?, MARKED_BY = ?, MARKED_AT = ? WHERE EVENT_ID = ? AND PLAYER_ID = ?',
    [status, markedBy, markedAt, eventId, playerId]
  );
}

async function listForEvent(eventId) {
  const rows = await all(
    `SELECT U.ID AS playerId, U.FULL_NAME AS fullName, U.POSITION AS position, U.SHIRT_NUMBER AS shirtNumber,
            A.STATUS AS status
     FROM USER U
     LEFT JOIN ATTENDANCE A ON A.PLAYER_ID = U.ID AND A.EVENT_ID = ?
     WHERE U.ROLE = 'player' AND U.CALLED_UP = 1 AND U.IS_ACTIVE = 1
     ORDER BY U.FULL_NAME`,
    [eventId]
  );
  return rows.map((row) => ({ ...row, status: row.status || 'not marked' }));
}

function summaryForAll() {
  return all(
    `SELECT U.ID AS playerId, U.FULL_NAME AS fullName, U.POSITION AS position,
            COUNT(CASE WHEN A.STATUS = 'present' THEN 1 END) AS attended,
            COUNT(A.ID) AS total
     FROM USER U
     LEFT JOIN ATTENDANCE A ON A.PLAYER_ID = U.ID
     WHERE U.ROLE = 'player' AND U.IS_ACTIVE = 1
     GROUP BY U.ID
     ORDER BY U.FULL_NAME`
  );
}

function summaryForPlayer(playerId) {
  return get(
    `SELECT COUNT(CASE WHEN STATUS = 'present' THEN 1 END) AS attended, COUNT(*) AS total
     FROM ATTENDANCE WHERE PLAYER_ID = ?`,
    [playerId]
  );
}

module.exports = { findMark, insertMark, updateMark, listForEvent, summaryForAll, summaryForPlayer };
