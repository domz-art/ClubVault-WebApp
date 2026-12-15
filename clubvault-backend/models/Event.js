const { run, get, all } = require('../db');

const EVENT_COLUMNS = `ID AS id, TYPE AS type, TITLE AS title, START_TIME AS startTime, END_TIME AS endTime,
  LOCATION AS location, OPPONENT AS opponent, CREATED_BY AS createdBy`;

function createEvent(event, createdBy) {
  return run(
    'INSERT INTO EVENT (TYPE, TITLE, START_TIME, END_TIME, LOCATION, OPPONENT, CREATED_BY) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [event.type, event.title, event.startTime, event.endTime, event.location, event.opponent, createdBy]
  );
}

function listEvents() {
  return all(`SELECT ${EVENT_COLUMNS} FROM EVENT ORDER BY START_TIME`);
}

function findById(id) {
  return get(`SELECT ${EVENT_COLUMNS} FROM EVENT WHERE ID = ?`, [id]);
}

function findNext(now) {
  return get(`SELECT ${EVENT_COLUMNS} FROM EVENT WHERE START_TIME > ? ORDER BY START_TIME LIMIT 1`, [now]);
}

function updateEvent(id, event) {
  return run(
    'UPDATE EVENT SET TYPE = ?, TITLE = ?, START_TIME = ?, END_TIME = ?, LOCATION = ?, OPPONENT = ? WHERE ID = ?',
    [event.type, event.title, event.startTime, event.endTime, event.location, event.opponent, id]
  );
}

function deleteEvent(id) {
  return run('DELETE FROM EVENT WHERE ID = ?', [id]);
}

module.exports = { createEvent, listEvents, findById, findNext, updateEvent, deleteEvent };
