const pool = require('../models/db');

// Apply a leave (create)
exports.applyLeave = async (req, res) => {
  const {
    employee_id,
    start_date,
    end_date,
    status,
    reason,
    // Alternate naming support
    employeeId,
    startDate,
    endDate,
    type: leaveType
  } = req.body;

  // Resolve values with fallback to camelCase equivalents
  let empId = employee_id || employeeId;
  const sDate = start_date || startDate;
  const eDate = end_date || endDate;
  const leaveReason = reason;
  const leaveStatus = status || 'pending';
  const leaveTypeFinal = leaveType || leaveType || 'vacation';

  try {
    // If user is an employee, look up their employee_id automatically
    if (req.user && req.user.role === 'employee' && !empId) {
      const [empRows] = await pool.query('SELECT id FROM employees WHERE email = ?', [req.user.email]);
      if (empRows.length > 0) {
        empId = empRows[0].id;
      }
    }

    // Basic validation
    if (!empId || !sDate || !eDate || !leaveReason) {
      return res.status(400).json({ error: 'employee_id, start_date, end_date and reason are required' });
    }
  if (new Date(sDate) > new Date(eDate)) {
    return res.status(400).json({ error: 'Start date must be before end date' });
  }
    // Verify employee exists
    const [empRows] = await pool.query('SELECT id FROM employees WHERE id = ?', [empId]);
    if (empRows.length === 0) {
      return res.status(400).json({ error: `Employee with id ${empId} does not exist` });
    }
    const [result] = await pool.execute(
      'INSERT INTO leaves (employee_id, start_date, end_date, status, reason, type) VALUES (?,?,?,?,?,?)',
      [empId, sDate, eDate, leaveStatus, leaveReason, leaveTypeFinal]
    );
    res.status(201).json({ id: result.insertId, employee_id: empId, start_date: sDate, end_date: eDate, status: leaveStatus, reason: leaveReason, type: leaveTypeFinal });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to apply leave' });
  }
};

// Get all leaves
exports.getAllLeaves = async (req, res) => {
  try {
    let query = 'SELECT * FROM leaves';
    const params = [];
    if (req.user && req.user.role === 'employee') {
      query = `
        SELECT leaves.* FROM leaves
        JOIN employees ON leaves.employee_id = employees.id
        WHERE employees.email = ?
      `;
      params.push(req.user.email);
    }
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch leaves' });
  }
};

// Update leave (e.g., approve)
exports.updateLeave = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const [result] = await pool.execute('UPDATE leaves SET status = ? WHERE id = ?', [status, id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Leave not found' });
    res.json({ message: 'Leave updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update leave' });
  }
};
