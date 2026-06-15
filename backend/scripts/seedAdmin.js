const pool = require('../models/db');
const bcrypt = require('bcrypt');
require('dotenv').config();

const ADMIN_EMAIL = 'admin@gmail.com';
const ADMIN_PASSWORD = 'password123'; // set to desired password

async function seedAdmin() {
  try {
    const [rows] = await pool.execute('SELECT id FROM users WHERE email = ?', [ADMIN_EMAIL]);
    if (rows.length) {
      console.log('Admin user already exists');
      return;
    }
    const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await pool.execute('INSERT INTO users (email, password_hash, role) VALUES (?,?,?)', [ADMIN_EMAIL, hash, 'admin']);
    console.log(`Admin user created: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
  } catch (err) {
    console.error('Error seeding admin user:', err);
  } finally {
    process.exit();
  }
}

seedAdmin();
