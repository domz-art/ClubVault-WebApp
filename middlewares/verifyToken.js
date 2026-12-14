const jwt = require('jsonwebtoken');
const User = require('../models/User');

const verifyToken = async (req, res, next) => {
  const token = req.cookies.token;
  if (!token) {
    return res.status(401).json({ message: 'You are not logged in' });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch (err) {
    return res.status(401).json({ message: 'Your login has expired. Log in again' });
  }

  const user = await User.findById(decoded.id);
  if (!user || user.IS_ACTIVE !== 1 || user.SESSION_VERSION !== decoded.sessionVersion) {
    return res.status(401).json({ message: 'Your login has expired. Log in again' });
  }

  req.user = {
    id: user.ID,
    fullName: user.FULL_NAME,
    email: user.EMAIL,
    role: user.ROLE,
    calledUp: user.CALLED_UP === 1,
    csrfToken: decoded.csrfToken,
  };
  next();
};

module.exports = verifyToken;