const Result = require('../models/Result');
const { loadEvent } = require('./eventController');
const { cleanText } = require('../middlewares/validators');

const isGoals = (value) => Number.isInteger(value) && value >= 0 && value <= 99;

const saveResult = async (req, res) => {
  const event = await loadEvent(req, res);
  if (!event) return;

  if (event.type !== 'match') {
    return res.status(409).json({ message: 'Only a match can have a result' });
  }
  if (new Date(event.startTime) > new Date()) {
    return res.status(409).json({ message: 'A result can be recorded once the match has started' });
  }

  const body = req.body || {};
  const summary = cleanText(body.summary) || null;
  if (!isGoals(body.egyptGoals) || !isGoals(body.opponentGoals)) {
    return res.status(400).json({ message: 'Goals must be whole numbers from 0 to 99' });
  }
  if (summary && summary.length > 500) {
    return res.status(400).json({ message: 'The summary must be 500 characters or fewer' });
  }

  const recordedAt = new Date().toISOString();
  const earlier = await Result.findByEvent(event.id);
  if (earlier) {
    await Result.updateResult(event.id, body.egyptGoals, body.opponentGoals, summary, req.user.id, recordedAt);
  } else {
    await Result.insertResult(event.id, body.egyptGoals, body.opponentGoals, summary, req.user.id, recordedAt);
  }

  res.status(200).json({ message: 'Result saved', result: await Result.findByEvent(event.id) });
};

const listResults = async (req, res) => {
  res.status(200).json({ results: await Result.listResults() });
};

module.exports = { saveResult, listResults };
