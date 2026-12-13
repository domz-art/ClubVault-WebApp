const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database(path.join(__dirname, 'clubvault.db'), (err) => {
  if (err) {
    console.error('Could not open the database:', err.message);
  } else {
    console.log('Connected to the ClubVault database.');
  }
});

const NOW = "(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))";

const createUserTable = `CREATE TABLE IF NOT EXISTS USER (
  ID INTEGER PRIMARY KEY AUTOINCREMENT,
  FULL_NAME TEXT NOT NULL,
  EMAIL TEXT NOT NULL UNIQUE,
  PASSWORD_HASH TEXT NOT NULL,
  ROLE TEXT NOT NULL DEFAULT 'player' CHECK (ROLE IN ('admin', 'coach', 'player')),
  IS_ACTIVE INTEGER NOT NULL DEFAULT 1 CHECK (IS_ACTIVE IN (0, 1)),
  PHONE TEXT,
  DATE_OF_BIRTH TEXT,
  POSITION TEXT CHECK (POSITION IN ('Goalkeeper', 'Defender', 'Midfielder', 'Forward')),
  SHIRT_NUMBER INTEGER UNIQUE CHECK (SHIRT_NUMBER BETWEEN 1 AND 99),
  CURRENT_CLUB TEXT,
  CALLED_UP INTEGER NOT NULL DEFAULT 0 CHECK (CALLED_UP IN (0, 1)),
  INJURY_STATUS TEXT,
  FAILED_ATTEMPTS INTEGER NOT NULL DEFAULT 0,
  LOCKED_UNTIL TEXT,
  SESSION_VERSION INTEGER NOT NULL DEFAULT 0,
  CREATED_AT TEXT NOT NULL DEFAULT ${NOW}
)`;

const createEventTable = `CREATE TABLE IF NOT EXISTS EVENT (
  ID INTEGER PRIMARY KEY AUTOINCREMENT,
  TYPE TEXT NOT NULL CHECK (TYPE IN ('camp', 'match')),
  TITLE TEXT NOT NULL,
  START_TIME TEXT NOT NULL,
  END_TIME TEXT NOT NULL CHECK (END_TIME >= START_TIME),
  LOCATION TEXT NOT NULL,
  OPPONENT TEXT,
  CREATED_BY INTEGER NOT NULL,
  CREATED_AT TEXT NOT NULL DEFAULT ${NOW},
  CHECK (TYPE = 'camp' OR OPPONENT IS NOT NULL),
  FOREIGN KEY (CREATED_BY) REFERENCES USER (ID)
)`;

const createAvailabilityTable = `CREATE TABLE IF NOT EXISTS AVAILABILITY (
  ID INTEGER PRIMARY KEY AUTOINCREMENT,
  EVENT_ID INTEGER NOT NULL,
  PLAYER_ID INTEGER NOT NULL,
  STATUS TEXT NOT NULL CHECK (STATUS IN ('available', 'unavailable')),
  REASON TEXT,
  UPDATED_AT TEXT NOT NULL DEFAULT ${NOW},
  UNIQUE (EVENT_ID, PLAYER_ID),
  CHECK (STATUS = 'available' OR REASON IS NOT NULL),
  FOREIGN KEY (EVENT_ID) REFERENCES EVENT (ID) ON DELETE CASCADE,
  FOREIGN KEY (PLAYER_ID) REFERENCES USER (ID)
)`;

const createAttendanceTable = `CREATE TABLE IF NOT EXISTS ATTENDANCE (
  ID INTEGER PRIMARY KEY AUTOINCREMENT,
  EVENT_ID INTEGER NOT NULL,
  PLAYER_ID INTEGER NOT NULL,
  STATUS TEXT NOT NULL CHECK (STATUS IN ('present', 'absent')),
  MARKED_BY INTEGER NOT NULL,
  MARKED_AT TEXT NOT NULL DEFAULT ${NOW},
  UNIQUE (EVENT_ID, PLAYER_ID),
  FOREIGN KEY (EVENT_ID) REFERENCES EVENT (ID) ON DELETE CASCADE,
  FOREIGN KEY (PLAYER_ID) REFERENCES USER (ID),
  FOREIGN KEY (MARKED_BY) REFERENCES USER (ID)
)`;

const createResultTable = `CREATE TABLE IF NOT EXISTS RESULT (
  ID INTEGER PRIMARY KEY AUTOINCREMENT,
  EVENT_ID INTEGER NOT NULL UNIQUE,
  EGYPT_GOALS INTEGER NOT NULL CHECK (EGYPT_GOALS >= 0),
  OPPONENT_GOALS INTEGER NOT NULL CHECK (OPPONENT_GOALS >= 0),
  SUMMARY TEXT,
  RECORDED_BY INTEGER NOT NULL,
  RECORDED_AT TEXT NOT NULL DEFAULT ${NOW},
  FOREIGN KEY (EVENT_ID) REFERENCES EVENT (ID) ON DELETE CASCADE,
  FOREIGN KEY (RECORDED_BY) REFERENCES USER (ID)
)`;

const createNoteTable = `CREATE TABLE IF NOT EXISTS NOTE (
  ID INTEGER PRIMARY KEY AUTOINCREMENT,
  TITLE TEXT NOT NULL,
  BODY TEXT NOT NULL,
  AUTHOR_ID INTEGER NOT NULL,
  CREATED_AT TEXT NOT NULL DEFAULT ${NOW},
  FOREIGN KEY (AUTHOR_ID) REFERENCES USER (ID)
)`;

const createFeedbackTable = `CREATE TABLE IF NOT EXISTS FEEDBACK (
  ID INTEGER PRIMARY KEY AUTOINCREMENT,
  PLAYER_ID INTEGER NOT NULL,
  AUTHOR_ID INTEGER NOT NULL,
  BODY TEXT NOT NULL,
  CREATED_AT TEXT NOT NULL DEFAULT ${NOW},
  FOREIGN KEY (PLAYER_ID) REFERENCES USER (ID),
  FOREIGN KEY (AUTHOR_ID) REFERENCES USER (ID)
)`;

const createAuthLogTable = `CREATE TABLE IF NOT EXISTS AUTH_LOG (
  ID INTEGER PRIMARY KEY AUTOINCREMENT,
  USER_ID INTEGER,
  EMAIL TEXT NOT NULL,
  ACTION TEXT NOT NULL CHECK (ACTION IN ('signup', 'login', 'logout', 'lockout', 'password_change')),
  SUCCESS INTEGER NOT NULL CHECK (SUCCESS IN (0, 1)),
  DETAIL TEXT,
  IP_ADDRESS TEXT NOT NULL,
  CREATED_AT TEXT NOT NULL DEFAULT ${NOW},
  FOREIGN KEY (USER_ID) REFERENCES USER (ID)
)`;

db.serialize(() => {
  db.run('PRAGMA foreign_keys = ON');
  db.run(createUserTable);
  db.run(createEventTable);
  db.run(createAvailabilityTable);
  db.run(createAttendanceTable);
  db.run(createResultTable);
  db.run(createNoteTable);
  db.run(createFeedbackTable);
  db.run(createAuthLogTable);
});

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) {
        reject(err);
      } else {
        resolve({ id: this.lastID, changes: this.changes });
      }
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row);
      }
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
}

module.exports = { db, run, get, all };