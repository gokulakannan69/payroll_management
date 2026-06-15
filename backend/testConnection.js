const pool = require('./models/db');

async function test() {
  try {
    const [rows] = await pool.query('SELECT * FROM employees');
    console.log('Success! Retrieved rows:', rows.length);
    console.log(rows);
    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}
test();
