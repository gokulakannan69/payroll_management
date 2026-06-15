const pool = require('../models/db');

async function showTable(table) {
  try {
    const [rows] = await pool.query(`SELECT * FROM ${table}`);
    console.log(`--- ${table} ---`);
    console.table(rows);
  } catch (e) {
    console.error(`Error fetching ${table}:`, e.message);
  }
}

(async () => {
  await showTable('employees');
  await showTable('departments');
  // Add more tables if needed, e.g., payroll, leaves, users
  // await showTable('payroll');
  // await showTable('leaves');
})();
