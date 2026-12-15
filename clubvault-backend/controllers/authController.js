const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AuthLog = require('../models/AuthLog');
const { cleanText, isEmail, isStrongPassword } = require('../middlewares/validators');

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MINUTES = 15;
const LOGIN_MINUTES = 60;

const DUMMY_HASH = bcrypt.hashSync('no account has this password', 10);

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

const login = async (req, res) => {
  const body = req.body || {};
  const email = String(body.email || '').trim().toLowerCase();
  const password = body.password;

  if (!isEmail(email) || typeof password !== 'string' || password.length === 0 || password.length > 72) {
    return res.status(400).json({ message: 'Enter a valid email and password' });
  }

  const user = await User.findByEmail(email);
  if (!user) {
    await bcrypt.compare(password, DUMMY_HASH);
    await AuthLog.addLog({ email, action: 'login', success: false, detail: 'unknown email', ip: req.ip });
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  if (user.LOCKED_UNTIL) {
    if (new Date(user.LOCKED_UNTIL) > new Date()) {
      await AuthLog.addLog({ userId: user.ID, email, action: 'login', success: false, detail: 'account locked', ip: req.ip });
      return res.status(423).json({ message: `Account locked. Try again after ${LOCK_MINUTES} minutes` });
    }
    await User.resetFailedAttempts(user.ID);
    user.FAILED_ATTEMPTS = 0;
  }

  const isMatch = await bcrypt.compare(password, user.PASSWORD_HASH);
  if (!isMatch) {
    await User.addFailedAttempt(user.ID);
    await AuthLog.addLog({ userId: user.ID, email, action: 'login', success: false, detail: 'wrong password', ip: req.ip });

    if (user.FAILED_ATTEMPTS + 1 >= MAX_FAILED_ATTEMPTS) {
      const lockedUntil = new Date(Date.now() + LOCK_MINUTES * 60 * 1000).toISOString();
      await User.lockAccount(user.ID, lockedUntil);
      await AuthLog.addLog({ userId: user.ID, email, action: 'lockout', success: false, detail: `locked for ${LOCK_MINUTES} minutes`, ip: req.ip });
      return res.status(423).json({ message: `Account locked. Try again after ${LOCK_MINUTES} minutes` });
    }
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  if (user.IS_ACTIVE !== 1) {
    await AuthLog.addLog({ userId: user.ID, email, action: 'login', success: false, detail: 'account deactivated', ip: req.ip });
    return res.status(403).json({ message: 'This account is deactivated' });
  }

  await User.resetFailedAttempts(user.ID);

  const csrfToken = crypto.randomBytes(32).toString('hex');
  const token = jwt.sign(
    { id: user.ID, role: user.ROLE, sessionVersion: user.SESSION_VERSION, csrfToken },
    process.env.JWT_SECRET,
    { algorithm: 'HS256', expiresIn: `${LOGIN_MINUTES}m` }
  );

  res.cookie('token', token, {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    maxAge: LOGIN_MINUTES * 60 * 1000,
  });

  await AuthLog.addLog({ userId: user.ID, email, action: 'login', success: true, ip: req.ip });

  res.status(200).json({
    message: 'Login successful',
    user: { id: user.ID, fullName: user.FULL_NAME, role: user.ROLE },
    csrfToken,
  });
};

const logout = async (req, res) => {
  await User.raiseSessionVersion(req.user.id);
  res.clearCookie('token', { httpOnly: true, secure: true, sameSite: 'strict' });
  await AuthLog.addLog({ userId: req.user.id, email: req.user.email, action: 'logout', success: true, ip: req.ip });
  res.status(200).json({ message: 'Logged out' });
};

const me = (req, res) => {
  res.status(200).json({
    user: { id: req.user.id, fullName: req.user.fullName, email: req.user.email, role: req.user.role, calledUp: req.user.calledUp },
    csrfToken: req.user.csrfToken,
  });
};

module.exports = { signup, login, logout, me };
