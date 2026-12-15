const { run, all } = require('../db');

function createNote(title, body, authorId) {
  return run('INSERT INTO NOTE (TITLE, BODY, AUTHOR_ID) VALUES (?, ?, ?)', [title, body, authorId]);
}

function listNotes() {
  return all(
    `SELECT N.ID AS id, N.TITLE AS title, N.BODY AS body, U.FULL_NAME AS authorName, N.CREATED_AT AS createdAt
     FROM NOTE N
     JOIN USER U ON U.ID = N.AUTHOR_ID
     ORDER BY N.ID DESC`
  );
}

module.exports = { createNote, listNotes };
