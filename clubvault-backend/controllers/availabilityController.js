const Availability = require('../models/Availability');
const { loadEvent } = require('./eventController');
const { cleanText } = require('../middlewares/validators');

const saveAvailability = async (req, res) => {
  if (!req.user.calledUp) {
    return res.status(403).json({ message: 'Only called-up players can confirm availability' });
  }

  const event = await loadEvent(req, res);
  if (!event) return;

  const body = req.body || {};
  const status = body.status;
  const reason = cleanText(body.reason);
  if (status !== 'available' && status !== 'unavailable') {
    return res.status(400).json({ message: 'Status must be available or unavailable' });
  }
  if (status === 'unavailable' && (reason.length < 3 || reason.length > 200)) {
    return res.status(400).json({ message: 'Give a reason of 3 to 200 characters when you are unavailable' });
  }

  if (new Date(event.startTime) <= new Date()) {
    return res.status(409).json({ message: 'Availability is closed because this event has already started' });
  }

  const savedReason = status === 'unavailable' ? reason : null;
  const updatedAt = new Date().toISOString();
  const earlier = await Availability.findAnswer(event.id, req.user.id);
  if (earlier) {
    await Availability.updateAnswer(event.id, req.user.id, status, savedReason, updatedAt);
  } else {
    await Availability.insertAnswer(event.id, req.user.id, status, savedReason, updatedAt);
  }

  res.status(200).json({
    message: 'Availability saved',
    availability: { eventId: event.id, status, reason: savedReason, updatedAt },
  });
};

const listAvailability = async (req, res) => {
  const event = await loadEvent(req, res);
  if (!event) return;

  const answers = await Availability.listForEvent(event.id);
  res.status(200).json({
    event,
    availableCount: answers.filter((a) => a.status === 'available').length,
    answers,
  });
};

module.exports = { saveAvailability, listAvailability };
