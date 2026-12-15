const Attendance = require('../models/Attendance');
const User = require('../models/User');
const { loadEvent } = require('./eventController');

const saveAttendance = async (req, res) => {
  const event = await loadEvent(req, res);
  if (!event) return;

  if (new Date(event.startTime) > new Date()) {
    return res.status(409).json({ message: 'Attendance can be taken once the event has started' });
  }

  const records = (req.body || {}).records;
  if (!Array.isArray(records) || records.length === 0 || records.length > 100) {
    return res.status(400).json({ message: 'Send a list of 1 to 100 records' });
  }
  for (const record of records) {
    if (!record || !Number.isInteger(record.playerId) || record.playerId < 1) {
      return res.status(400).json({ message: 'Each record needs a playerId' });
    }
    if (record.status !== 'present' && record.status !== 'absent') {
      return res.status(400).json({ message: 'Each status must be present or absent' });
    }
    const player = await User.findById(record.playerId);
    if (!player || player.ROLE !== 'player' || player.CALLED_UP !== 1 || player.IS_ACTIVE !== 1) {
      return res.status(400).json({ message: `Player ${record.playerId} is not in the squad` });
    }
  }

  const markedAt = new Date().toISOString();
  for (const record of records) {
    const earlier = await Attendance.findMark(event.id, record.playerId);
    if (earlier) {
      await Attendance.updateMark(event.id, record.playerId, record.status, req.user.id, markedAt);
    } else {
      await Attendance.insertMark(event.id, record.playerId, record.status, req.user.id, markedAt);
    }
  }

  res.status(200).json({ message: 'Attendance saved', attendance: await Attendance.listForEvent(event.id) });
};

const listAttendance = async (req, res) => {
  const event = await loadEvent(req, res);
  if (!event) return;
  res.status(200).json({ event, attendance: await Attendance.listForEvent(event.id) });
};

const getSummary = async (req, res) => {
  res.status(200).json({ summary: await Attendance.summaryForAll() });
};

const getMySummary = async (req, res) => {
  res.status(200).json({ summary: await Attendance.summaryForPlayer(req.user.id) });
};

module.exports = { saveAttendance, listAttendance, getSummary, getMySummary };
