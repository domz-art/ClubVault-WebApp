const Feedback = require('../models/Feedback');
const User = require('../models/User');
const { cleanText } = require('../middlewares/validators');

const sendFeedback = async (req, res) => {
  const body = req.body || {};
  const playerId = body.playerId;
  const text = cleanText(body.body);

  if (!Number.isInteger(playerId) || playerId < 1) {
    return res.status(400).json({ message: 'Choose a player' });
  }
  if (text.length < 2 || text.length > 1000) {
    return res.status(400).json({ message: 'The feedback must be 2 to 1000 characters' });
  }
  const player = await User.findById(playerId);
  if (!player || player.ROLE !== 'player') {
    return res.status(404).json({ message: 'Player not found' });
  }

  const result = await Feedback.createFeedback(playerId, req.user.id, text);
  res.status(201).json({ message: 'Feedback sent', feedback: { id: result.id, playerId } });
};

const listMyFeedback = async (req, res) => {
  res.status(200).json({ feedback: await Feedback.listForPlayer(req.user.id) });
};

module.exports = { sendFeedback, listMyFeedback };
