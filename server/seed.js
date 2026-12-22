const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');

// Creates (or updates role of) the admin account using env variables
async function seedAdmin() {
  const name = process.env.ADMIN_NAME || 'Portal Admin';
  const email = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = String(process.env.ADMIN_PASSWORD || '');

  if (!email || password.length < 6) {
    console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (min 6 chars) in server/.env before seeding.');
    process.exit(1);
  }

  await connectDB();

  const existing = await User.findOne({ email });
  const hashedPassword = await bcrypt.hash(password, 10);

  if (existing) {
    existing.name = name;
    existing.password = hashedPassword;
    existing.role = 'admin';
    existing.isBlocked = false;
    await existing.save();
    console.log(`Updated admin account: ${email}`);
  } else {
    await User.create({
      name,
      email,
      password: hashedPassword,
      rollNumber: 'ADMIN',
      role: 'admin',
    });
    console.log(`Created admin account: ${email}`);
  }

  await mongoose.disconnect();
}

seedAdmin().catch((err) => {
  console.error('Seed error:', err.message);
  process.exit(1);
});
