const Event = require('../models/Event');
const Availability = require('../models/Availability');
const { cleanText, isId, isDateTime } = require('../middlewares/validators');

const loadEvent = async (req, res) => {
  if (!isId(req.params.id)) {
    res.status(400).json({ message: 'The id in the address is not valid' });
    return null;
  }
  const event = await Event.findById(Number(req.params.id));
  if (!event) {
    res.status(404).json({ message: 'Event not found' });
    return null;
  }
  return event;
};

const readEventBody = (body) => {
  const type = body.type;
  const title = cleanText(body.title);
  const location = cleanText(body.location);
  const opponent = cleanText(body.opponent);

  if (type !== 'camp' && type !== 'match') {
    return { error: 'Type must be camp or match' };
  }
  if (title.length < 2 || title.length > 100) {
    return { error: 'Title must be 2 to 100 characters' };
  }
  if (!isDateTime(body.startTime) || !isDateTime(body.endTime)) {
    return { error: 'Start and end must be a date and time, for example 2027-03-20T18:00:00.000Z' };
  }
  const startTime = new Date(body.startTime).toISOString();
  const endTime = new Date(body.endTime).toISOString();
  if (endTime < startTime) {
    return { error: 'The end cannot be before the start' };
  }
  if (location.length < 2 || location.length > 100) {
    return { error: 'Location must be 2 to 100 characters' };
  }
  if (type === 'match' && (opponent.length < 2 || opponent.length > 80)) {
    return { error: 'A match needs an opponent of 2 to 80 characters' };
  }

  return {
    event: { type, title, startTime, endTime, location, opponent: type === 'match' ? opponent : null },
  };
};

const listEvents = async (req, res) => {
  const events = await Event.listEvents();

  if (req.user.role === 'player') {
    const answers = await Availability.listForPlayer(req.user.id);
    for (const event of events) {
      const answer = answers.find((a) => a.eventId === event.id);
      event.myAvailability = answer ? { status: answer.status, reason: answer.reason } : null;
    }
  }

  res.status(200).json({ events });
};

const getEvent = async (req, res) => {
  const event = await loadEvent(req, res);
  if (!event) return;
  res.status(200).json({ event });
};

const createEvent = async (req, res) => {
  const { error, event } = readEventBody(req.body || {});
  if (error) {
    return res.status(400).json({ message: error });
  }
  const result = await Event.createEvent(event, req.user.id);
  res.status(201).json({ message: 'Event created', event: await Event.findById(result.id) });
};

const updateEvent = async (req, res) => {
  const existing = await loadEvent(req, res);
  if (!existing) return;

  const { error, event } = readEventBody(req.body || {});
  if (error) {
    return res.status(400).json({ message: error });
  }
  await Event.updateEvent(existing.id, event);
  res.status(200).json({ message: 'Event updated', event: await Event.findById(existing.id) });
};

const deleteEvent = async (req, res) => {
  const existing = await loadEvent(req, res);
  if (!existing) return;
  await Event.deleteEvent(existing.id);
  res.status(200).json({ message: 'Event deleted' });
};

module.exports = { loadEvent, listEvents, getEvent, createEvent, updateEvent, deleteEvent };
