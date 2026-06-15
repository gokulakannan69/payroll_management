require('dotenv').config();
// Gemini SDK
const { GoogleGenerativeAI } = require('google-generativeai');
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const pool = require('../models/db'); // MySQL pool
const { upsertChunk } = require('../models/vectorStore');

async function embed(text) {
  // Gemini embedding model
  const model = genAI.getGenerativeModel({ model: 'embedding-001' });
  const result = await model.embedContent(text);
  return result.embedding.values;
}

async function indexTable(tableName, rows, formatter) {
  for (const row of rows) {
    const chunk = formatter(row);
    const embedding = await embed(chunk);
    await upsertChunk({ table_name: tableName, row_id: row.id, chunk, embedding });
  }
}

(async () => {
  try {
    // Employees
    const [empRows] = await pool.query('SELECT id, first_name, last_name, email, department_id FROM employees');
    await indexTable('employees', empRows, r => `Employee ${r.id} – ${r.first_name} ${r.last_name} – Email ${r.email} – Dept ${r.department_id}`);

    // Payroll
    const [payRows] = await pool.query('SELECT id, employee_id, month, year, net_salary FROM payroll');
    await indexTable('payroll', payRows, r => `Payroll ${r.id} – Emp ${r.employee_id} – ${r.month}/${r.year} – Net $${r.net_salary}`);

    // Leaves
    const [leaveRows] = await pool.query('SELECT id, employee_id, start_date, end_date, status, reason FROM leaves');
    await indexTable('leaves', leaveRows, r => `Leave ${r.id} – Emp ${r.employee_id} – ${r.start_date} → ${r.end_date} – ${r.status} – Reason ${r.reason || ''}`);

    console.log('Vector index built successfully');
    process.exit(0);
  } catch (e) {
    console.error('Indexing error', e);
    process.exit(1);
  }
})();
