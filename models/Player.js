const { run, get, all } = require('../db');
const { encrypt, decrypt } = require('../encryption');

function toPlayer(row) {
  return {
    id: row.ID,
    fullName: row.FULL_NAME,
    position: row.POSITION,
    shirtNumber: row.SHIRT_NUMBER,
    currentClub: row.CURRENT_CLUB,
    calledUp: row.CALLED_UP === 1,
    injuryStatus: decrypt(row.INJURY_STATUS),
  };
}

function listPlayers(position = null) {
  if (position) {
    return all(
      "SELECT * FROM USER WHERE ROLE = 'player' AND IS_ACTIVE = 1 AND POSITION = ? ORDER BY FULL_NAME",
      [position]
    );
  }
  return all("SELECT * FROM USER WHERE ROLE = 'player' AND IS_ACTIVE = 1 ORDER BY FULL_NAME");
}

function findByShirtNumber(shirtNumber) {
  return get('SELECT * FROM USER WHERE SHIRT_NUMBER = ?', [shirtNumber]);
}

function updatePlayerDetails(id, position, shirtNumber) {
  return run('UPDATE USER SET POSITION = ?, SHIRT_NUMBER = ? WHERE ID = ?', [position, shirtNumber, id]);
}

function setCalledUp(id, calledUp) {
  return run('UPDATE USER SET CALLED_UP = ? WHERE ID = ?', [calledUp ? 1 : 0, id]);
}

function updateInjuryStatus(id, injuryStatus) {
  return run('UPDATE USER SET INJURY_STATUS = ? WHERE ID = ?', [encrypt(injuryStatus), id]);
}

async function countCalledUp() {
  const row = await get("SELECT COUNT(*) AS total FROM USER WHERE ROLE = 'player' AND CALLED_UP = 1 AND IS_ACTIVE = 1");
  return row.total;
}

module.exports = {
  toPlayer,
  listPlayers,
  findByShirtNumber,
  updatePlayerDetails,
  setCalledUp,
  updateInjuryStatus,
  countCalledUp,
};
