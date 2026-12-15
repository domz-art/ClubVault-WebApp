const Note = require('../models/Note');
const { cleanText } = require('../middlewares/validators');

const listNotes = async (req, res) => {
  res.status(200).json({ notes: await Note.listNotes() });
};

const createNote = async (req, res) => {
  const body = req.body || {};
  const title = cleanText(body.title);
  const text = cleanText(body.body);

  if (title.length < 2 || title.length > 100) {
    return res.status(400).json({ message: 'Title must be 2 to 100 characters' });
  }
  if (text.length < 2 || text.length > 1000) {
    return res.status(400).json({ message: 'The note must be 2 to 1000 characters' });
  }

  const result = await Note.createNote(title, text, req.user.id);
  res.status(201).json({ message: 'Note posted', note: { id: result.id, title, body: text } });
};

module.exports = { listNotes, createNote };
