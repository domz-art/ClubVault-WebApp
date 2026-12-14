const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const bcrypt = require('bcryptjs');
const { db } = require('./db');
const User = require('./models/User');
const { isEmail, isStrongPassword } = require('./middlewares/validators');

const seedAdmin = async () => {
  const fullName = process.env.ADMIN_NAME || 'Team Manager';
  const email = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!isEmail(email) || !isStrongPassword(password)) {
    console.log('Set ADMIN_EMAIL and a strong ADMIN_PASSWORD first.');
    return;
  }
  if (await User.findByEmail(email)) {
    console.log('An account with this email already exists. Nothing was changed.');
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const result = await User.createUser(fullName, email, passwordHash, 'admin');
  console.log(`Admin account created with id ${result.id}.`);
};

seedAdmin()
  .catch((err) => console.error(err))
  .finally(() => db.close());