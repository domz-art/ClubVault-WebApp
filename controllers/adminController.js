const bcrypt = require('bcryptjs');
const User = require('../models/User');
const AuthLog = require('../models/AuthLog');
const { cleanText, isEmail, isStrongPassword, isId } = require('../middlewares/validators');

const ROLES = ['admin', 'coach', 'player'];

const loadUser = async (req, res) => {
  if (!isId(req.params.id)) {
    res.status(400).json({ message: 'The id in the address is not valid' });
    return null;
  }
  const user = await User.findById(Number(req.params.id));
  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return null;
  }
  return user;
};

const listUsers = async (req, res) => {
  const rows = await User.listUsers();
  res.status(200).json({ users: rows.map(User.toAccount) });
};

const createUser = async (req, res) => {
  const body = req.body || {};
  const fullName = cleanText(body.fullName);
  const email = String(body.email || '').trim().toLowerCase();
  const password = body.password;
  const role = body.role;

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
  if (!ROLES.includes(role)) {
    return res.status(400).json({ message: 'Role must be admin, coach or player' });
  }
  if (await User.findByEmail(email)) {
    return res.status(409).json({ message: 'This email is already registered' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const result = await User.createUser(fullName, email, passwordHash, role);
  await AuthLog.addLog({
    userId: result.id, email, action: 'signup', success: true,
    detail: `Created by admin ${req.user.id}`, ip: req.ip,
  });
  res.status(201).json({ message: 'Account created', user: { id: result.id, fullName, email, role } });
};

const updateUser = async (req, res) => {
  const user = await loadUser(req, res);
  if (!user) return;

  const body = req.body || {};
  const fullName = cleanText(body.fullName);
  const email = String(body.email || '').trim().toLowerCase();

  if (fullName.length < 2 || fullName.length > 80) {
    return res.status(400).json({ message: 'Full name must be 2 to 80 characters' });
  }
  if (!isEmail(email)) {
    return res.status(400).json({ message: 'Enter a valid email address' });
  }
  const owner = await User.findByEmail(email);
  if (owner && owner.ID !== user.ID) {
    return res.status(409).json({ message: 'This email is already registered' });
  }

  await User.updateAccount(user.ID, fullName, email);
  res.status(200).json({ message: 'Account updated', user: User.toAccount(await User.findById(user.ID)) });
};

const updateRole = async (req, res) => {
  const user = await loadUser(req, res);
  if (!user) return;

  const role = (req.body || {}).role;
  if (!ROLES.includes(role)) {
    return res.status(400).json({ message: 'Role must be admin, coach or player' });
  }
  if (user.ID === req.user.id) {
    return res.status(400).json({ message: 'You cannot change your own role' });
  }

  await User.updateRole(user.ID, role);
  res.status(200).json({ message: 'Role updated', user: User.toAccount(await User.findById(user.ID)) });
};

const updateStatus = async (req, res) => {
  const user = await loadUser(req, res);
  if (!user) return;

  const isActive = (req.body || {}).isActive;
  if (typeof isActive !== 'boolean') {
    return res.status(400).json({ message: 'isActive must be true or false' });
  }
  if (user.ID === req.user.id) {
    return res.status(400).json({ message: 'You cannot deactivate your own account' });
  }

  await User.updateStatus(user.ID, isActive);
  res.status(200).json({
    message: isActive ? 'Account reactivated' : 'Account deactivated',
    user: User.toAccount(await User.findById(user.ID)),
  });
};

const listLogs = async (req, res) => {
  const logs = await AuthLog.listLogs();
  res.status(200).json({ logs });
};

module.exports = { listUsers, createUser, updateUser, updateRole, updateStatus, listLogs };
