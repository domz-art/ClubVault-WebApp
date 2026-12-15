const { run, get, all } = require('../db');

function findByEvent(eventId) {
  return get(
    `SELECT EVENT_ID AS eventId, EGYPT_GOALS AS egyptGoals, OPPONENT_GOALS AS opponentGoals,
            SUMMARY AS summary, RECORDED_AT AS recordedAt
     FROM RESULT WHERE EVENT_ID = ?`,
    [eventId]
  );
}

function insertResult(eventId, egyptGoals, opponentGoals, summary, recordedBy, recordedAt) {
  return run(
    'INSERT INTO RESULT (EVENT_ID, EGYPT_GOALS, OPPONENT_GOALS, SUMMARY, RECORDED_BY, RECORDED_AT) VALUES (?, ?, ?, ?, ?, ?)',
    [eventId, egyptGoals, opponentGoals, summary, recordedBy, recordedAt]
  );
}

function updateResult(eventId, egyptGoals, opponentGoals, summary, recordedBy, recordedAt) {
  return run(
    'UPDATE RESULT SET EGYPT_GOALS = ?, OPPONENT_GOALS = ?, SUMMARY = ?, RECORDED_BY = ?, RECORDED_AT = ? WHERE EVENT_ID = ?',
    [egyptGoals, opponentGoals, summary, recordedBy, recordedAt, eventId]
  );
}

function listResults() {
  return all(
    `SELECT E.ID AS eventId, E.TITLE AS title, E.OPPONENT AS opponent, E.START_TIME AS startTime,
            E.LOCATION AS location, R.EGYPT_GOALS AS egyptGoals, R.OPPONENT_GOALS AS opponentGoals,
            R.SUMMARY AS summary
     FROM RESULT R
     JOIN EVENT E ON E.ID = R.EVENT_ID
     WHERE E.TYPE = 'match'
     ORDER BY E.START_TIME DESC`
  );
}

module.exports = { findByEvent, insertResult, updateResult, listResults };
