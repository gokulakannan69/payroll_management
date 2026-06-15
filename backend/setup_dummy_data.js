const mysql = require('mysql2/promise');
(async () => {
  const pool = mysql.createPool({host:'localhost',user:'root',password:'1234',database:'payroll_db'});
  const [rows] = await pool.query("SELECT id FROM employees WHERE email = 'user@gmail.com'");
  const empId = rows[0].id;
  await pool.execute("INSERT INTO payroll (employee_id, month_year, basic_salary, allowances, deductions, tax) VALUES (?, '2026-06-01', 4500, 450, 225, 540)", [empId]);
  await pool.execute("INSERT INTO leaves (employee_id, start_date, end_date, status, reason, type) VALUES (?, '2026-06-15', '2026-06-16', 'pending', 'Doctor appointment', 'vacation')", [empId]);
  console.log('Data generated successfully for user@gmail.com');
  process.exit(0);
})();
