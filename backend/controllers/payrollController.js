const pool = require('../models/db');

// Create payroll record (monthly)
exports.createPayroll = async (req, res) => {
  const { employee_id, month, year, basic_salary, allowances, deductions, tax } = req.body;
  const month_year = `${year}-${String(month).padStart(2, '0')}-01`;
  // calculate net salary
  try {
      const [result] = await pool.execute(
        'INSERT INTO payroll (employee_id, month_year, basic_salary, allowances, deductions, tax) VALUES (?,?,?,?,?,?)',
        [employee_id, month_year, basic_salary, allowances, deductions, tax]
      );
      // Fetch the generated net_pay from DB
      const [row] = await pool.query('SELECT net_pay FROM payroll WHERE id = ?', [result.insertId]);
      const net_salary = row[0].net_pay;
      res.status(201).json({ id: result.insertId, employee_id, month, year, basic_salary, allowances, deductions, tax, net_salary });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create payroll record' });
  }
};


// Get all payroll records
exports.getAllPayrolls = async (req, res) => {
  try {
    let query = 'SELECT id, employee_id, MONTH(month_year) AS month, YEAR(month_year) AS year, allowances, deductions, tax, net_pay AS net_salary FROM payroll';
    const params = [];
    if (req.user && req.user.role === 'employee') {
      query = `
        SELECT payroll.id, payroll.employee_id, MONTH(payroll.month_year) AS month, YEAR(payroll.month_year) AS year, payroll.allowances, payroll.deductions, payroll.tax, payroll.net_pay AS net_salary
        FROM payroll
        JOIN employees ON payroll.employee_id = employees.id
        WHERE employees.email = ?
      `;
      params.push(req.user.email);
    }
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch payroll records' });
  }
};

// Get quarterly payroll report (total net salary and count for current quarter)
exports.getQuarterlyReport = async (req, res) => {
  try {
    const now = new Date();
    const month = now.getMonth() + 1;
    const quarter = Math.ceil(month / 3);
    const year = now.getFullYear();
    const startMonth = (quarter - 1) * 3 + 1;
    const endMonth = quarter * 3;
    const [rows] = await pool.query(
      `SELECT SUM(net_pay) AS totalNet, COUNT(*) AS totalCount
       FROM payroll
       WHERE YEAR(month_year) = ? AND MONTH(month_year) BETWEEN ? AND ?`,
      [year, startMonth, endMonth]
    );
    const totalNet = rows[0].totalNet || 0;
    const totalCount = rows[0].totalCount || 0;
    res.json({ year, quarter, totalNet, totalCount });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch quarterly report' });
  }
};

module.exports = {
  createPayroll: exports.createPayroll,
  getAllPayrolls: exports.getAllPayrolls,
  getQuarterlyReport: exports.getQuarterlyReport
};
