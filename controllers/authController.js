const bcrypt = require('bcryptjs');
const User = require('../models/User');
const AuthLog = require('../models/AuthLog');
const { cleanText, isEmail, isStrongPassword } = require('../middlewares/validators');

const signup = async (req, res) => {
  const body = req.body || {};
  const fullName = cleanText(body.fullName);
  const email = String(body.email || '').trim().toLowerCase();
  const password = body.password;

  if (fullName.length < 2 || fullName.length > 80) {
    return res.status(400).json({ message: 'Full name must be 2 to 80 characters' });
  }
  if (!isEmail(email)) {
    return res.status(400).json({ message: 'Enter a valid email address' });
  }
  if (!isStrongPassword(password)) {
    return res.status(400).json({
      message: 'Password must be at least 8 characters with an uppercase letter, a lowercase letter, a number and a symbol',
    });
  }

  const existing = await User.findByEmail(email);
  if (existing) {
    return res.status(409).json({ message: 'This email is already registered' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const result = await User.createUser(fullName, email, passwordHash, 'player');

  await AuthLog.addLog({ userId: result.id, email, action: 'signup', success: true, ip: req.ip });

  res.status(201).json({
    message: 'Account created',
    user: { id: result.id, fullName, email, role: 'player' },
  });
};

module.exports = { signup };