const { run, all } = require('../db');
const { encrypt, decrypt } = require('../encryption');

function createFeedback(playerId, authorId, body) {
  return run('INSERT INTO FEEDBACK (PLAYER_ID, AUTHOR_ID, BODY) VALUES (?, ?, ?)', [playerId, authorId, encrypt(body)]);
}

async function listForPlayer(playerId) {
  const rows = await all(
    `SELECT F.ID AS id, F.BODY AS body, U.FULL_NAME AS authorName, F.CREATED_AT AS createdAt
     FROM FEEDBACK F
     JOIN USER U ON U.ID = F.AUTHOR_ID
     WHERE F.PLAYER_ID = ?
     ORDER BY F.ID DESC`,
    [playerId]
  );
  return rows.map((row) => ({ ...row, body: decrypt(row.body) }));
}

module.exports = { createFeedback, listForPlayer };
