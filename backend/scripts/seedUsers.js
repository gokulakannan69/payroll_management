require('dotenv').config();
const pool = require('../models/db');
const bcrypt = require('bcrypt');

// Credentials supplied by the user
const users = [
  { email: 'admin@gmail.com', password: 'admin123', role: 'admin' },
  { email: 'user@gmail.com', password: 'user123', role: 'employee' },
];

async function seed() {
  try {
    for (const u of users) {
      const [rows] = await pool.execute('SELECT id FROM users WHERE email = ?', [u.email]);
      if (rows.length) {
        console.log(`User ${u.email} already exists`);
        continue;
      }
      const hash = await bcrypt.hash(u.password, 10);
      await pool.execute('INSERT INTO users (email, password_hash, role) VALUES (?,?,?)', [u.email, hash, u.role]);
      console.log(`Created ${u.role} user: ${u.email} / ${u.password}`);
    }
  } catch (err) {
    console.error('Seeding error:', err);
  } finally {
    process.exit();
  }
}

seed();
