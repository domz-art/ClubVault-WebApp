const Event = require('../models/Event');
const Availability = require('../models/Availability');
const Player = require('../models/Player');
const { isDateTime } = require('../middlewares/validators');

const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;

const getDashboard = async (req, res) => {
  const now = new Date().toISOString();

  const nextEvent = (await Event.findNext(now)) || null;
  const availableCount = nextEvent ? await Availability.countAvailable(nextEvent.id) : 0;
  const squadCount = await Player.countCalledUp();

  const lastVisit = isDateTime(req.cookies.lastVisit) ? req.cookies.lastVisit : null;

  res.cookie('lastVisit', now, { httpOnly: true, secure: true, sameSite: 'strict', maxAge: THIRTY_DAYS });

  res.status(200).json({ nextEvent, availableCount, squadCount, lastVisit });
};

module.exports = { getDashboard };
