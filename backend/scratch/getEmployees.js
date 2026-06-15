const pool = require('../models/db');
(async () => {
  try {
    const [rows] = await pool.query('SELECT * FROM employees');
    console.log(JSON.stringify(rows, null, 2));
  } catch (e) {
    console.error('Error:', e);
  }
})();
