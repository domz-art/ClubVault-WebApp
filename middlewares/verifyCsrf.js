const verifyCsrf = (req, res, next) => {
  const sent = req.get('X-CSRF-Token');
  if (!sent || sent !== req.user.csrfToken) {
    return res.status(403).json({ message: 'Invalid CSRF token' });
  }
  next();
};

module.exports = verifyCsrf;