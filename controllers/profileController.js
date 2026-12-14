const bcrypt = require('bcryptjs');
const User = require('../models/User');
const AuthLog = require('../models/AuthLog');
const { cleanText, isStrongPassword, isPhone, isDate } = require('../middlewares/validators');

const getProfile = async (req, res) => {
  const user = await User.findById(req.user.id);
  res.status(200).json({ user: User.toProfile(user) });
};

const updateProfile = async (req, res) => {
  const body = req.body || {};
  const fullName = cleanText(body.fullName);
  const phone = cleanText(body.phone) || null;
  const dateOfBirth = cleanText(body.dateOfBirth) || null;
  const currentClub = cleanText(body.currentClub) || null;

  if (fullName.length < 2 || fullName.length > 80) {
    return res.status(400).json({ message: 'Full name must be 2 to 80 characters' });
  }
  if (phone && !isPhone(phone)) {
    return res.status(400).json({ message: 'Phone number must be 7 to 20 digits and may start with +' });
  }
  if (dateOfBirth && (!isDate(dateOfBirth) || dateOfBirth < '1900-01-01' || new Date(dateOfBirth) >= new Date())) {
    return res.status(400).json({ message: 'Date of birth must be a real past date written YYYY-MM-DD' });
  }
  if (currentClub && currentClub.length > 80) {
    return res.status(400).json({ message: 'Current club must be 80 characters or fewer' });
  }

  await User.updateOwnProfile(req.user.id, fullName, phone, dateOfBirth, currentClub);
  const user = await User.findById(req.user.id);
  res.status(200).json({ message: 'Profile updated', user: User.toProfile(user) });
};

const changePassword = async (req, res) => {
  const body = req.body || {};
  const currentPassword = body.currentPassword;
  const newPassword = body.newPassword;

  if (typeof currentPassword !== 'string' || currentPassword.length === 0 || currentPassword.length > 72) {
    return res.status(400).json({ message: 'Enter your current password' });
  }
  if (!isStrongPassword(newPassword)) {
    return res.status(400).json({
      message: 'New password must be at least 8 characters with an uppercase letter, a lowercase letter, a number and a symbol',
    });
  }
  if (newPassword === currentPassword) {
    return res.status(400).json({ message: 'The new password must be different from the current one' });
  }

  const user = await User.findById(req.user.id);
  const matches = await bcrypt.compare(currentPassword, user.PASSWORD_HASH);
  if (!matches) {
    await AuthLog.addLog({
      userId: user.ID, email: user.EMAIL, action: 'password_change', success: false,
      detail: 'Wrong current password', ip: req.ip,
    });
    return res.status(400).json({ message: 'Current password is incorrect' });
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await User.updatePassword(user.ID, passwordHash);
  await AuthLog.addLog({ userId: user.ID, email: user.EMAIL, action: 'password_change', success: true, ip: req.ip });

  res.clearCookie('token', { httpOnly: true, secure: true, sameSite: 'strict' });
  res.status(200).json({ message: 'Password changed. Log in again with the new password' });
};

module.exports = { getProfile, updateProfile, changePassword };
