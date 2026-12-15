const User = require('../models/User');
const Player = require('../models/Player');
const { isId } = require('../middlewares/validators');

const POSITIONS = ['Goalkeeper', 'Defender', 'Midfielder', 'Forward'];
const INJURY_STATUSES = ['fit', 'doubtful', 'injured'];

const loadPlayer = async (req, res) => {
  if (!isId(req.params.id)) {
    res.status(400).json({ message: 'The id in the address is not valid' });
    return null;
  }
  const user = await User.findById(Number(req.params.id));
  if (!user || user.ROLE !== 'player') {
    res.status(404).json({ message: 'Player not found' });
    return null;
  }
  return user;
};

const listPlayers = async (req, res) => {
  const position = req.query.position;
  if (position !== undefined && !POSITIONS.includes(position)) {
    return res.status(400).json({ message: 'Position must be Goalkeeper, Defender, Midfielder or Forward' });
  }
  const rows = await Player.listPlayers(position);
  res.status(200).json({ players: rows.map(Player.toPlayer) });
};

const getPlayer = async (req, res) => {
  const player = await loadPlayer(req, res);
  if (!player) return;
  res.status(200).json({ player: User.toProfile(player) });
};

const updatePlayer = async (req, res) => {
  const player = await loadPlayer(req, res);
  if (!player) return;

  const body = req.body || {};
  const position = body.position;
  const shirtNumber = body.shirtNumber;

  if (!POSITIONS.includes(position)) {
    return res.status(400).json({ message: 'Position must be Goalkeeper, Defender, Midfielder or Forward' });
  }
  if (!Number.isInteger(shirtNumber) || shirtNumber < 1 || shirtNumber > 99) {
    return res.status(400).json({ message: 'Shirt number must be a whole number from 1 to 99' });
  }
  const owner = await Player.findByShirtNumber(shirtNumber);
  if (owner && owner.ID !== player.ID) {
    return res.status(409).json({ message: 'This shirt number is already taken' });
  }

  await Player.updatePlayerDetails(player.ID, position, shirtNumber);
  res.status(200).json({ message: 'Player updated', player: Player.toPlayer(await User.findById(player.ID)) });
};

const callUp = async (req, res) => {
  const player = await loadPlayer(req, res);
  if (!player) return;
  await Player.setCalledUp(player.ID, true);
  res.status(200).json({ message: 'Player called up', player: Player.toPlayer(await User.findById(player.ID)) });
};

const drop = async (req, res) => {
  const player = await loadPlayer(req, res);
  if (!player) return;
  await Player.setCalledUp(player.ID, false);
  res.status(200).json({ message: 'Player dropped', player: Player.toPlayer(await User.findById(player.ID)) });
};

const setInjuryStatus = async (req, res) => {
  const player = await loadPlayer(req, res);
  if (!player) return;

  const injuryStatus = (req.body || {}).injuryStatus;
  if (!INJURY_STATUSES.includes(injuryStatus)) {
    return res.status(400).json({ message: 'Injury status must be fit, doubtful or injured' });
  }

  await Player.updateInjuryStatus(player.ID, injuryStatus);
  res.status(200).json({ message: 'Injury status updated', player: Player.toPlayer(await User.findById(player.ID)) });
};

module.exports = { listPlayers, getPlayer, updatePlayer, callUp, drop, setInjuryStatus };
