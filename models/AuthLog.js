const { run, all } = require('../db');

function addLog({ userId = null, email, action, success, detail = null, ip }) {
  return run(
    'INSERT INTO AUTH_LOG (USER_ID, EMAIL, ACTION, SUCCESS, DETAIL, IP_ADDRESS) VALUES (?, ?, ?, ?, ?, ?)',
    [userId, email, action, success ? 1 : 0, detail, ip]
  );
}

async function listLogs(limit = 200) {
  const rows = await all(
    `SELECT ID AS id, USER_ID AS userId, EMAIL AS email, ACTION AS action,
            SUCCESS AS success, DETAIL AS detail, IP_ADDRESS AS ipAddress, CREATED_AT AS createdAt
     FROM AUTH_LOG ORDER BY ID DESC LIMIT ?`,
    [limit]
  );
  return rows.map((row) => ({ ...row, success: row.success === 1 }));
}

module.exports = { addLog, listLogs };