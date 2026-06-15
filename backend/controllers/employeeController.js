const pool = require('../models/db');

const bcrypt = require('bcrypt');

// Create a new employee
exports.createEmployee = async (req, res) => {
  const { name, email, salary } = req.body;
  // Validate required fields
  if (!name || !email || salary == null) {
    return res.status(400).json({ error: 'Missing required fields (name, email, salary)' });
  }
  // Determine first and last name from provided name
  const [first_name, ...rest] = name.split(' ');
  const last_name = rest.join(' ');
  const safe_first_name = first_name || 'Unknown';
  const safe_last_name = last_name || '';

  try {
    const phone = req.body.phone || null;
    const role = req.body.role || 'employee';

    // Check if user login already exists to prevent partial failure
    const [existingUsers] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUsers.length > 0) {
       return res.status(400).json({ error: 'A login account with this email already exists.' });
    }

    const [result] = await pool.execute(
      "INSERT INTO employees (first_name, last_name, email, phone, hire_date, salary, role) VALUES (?,?,?,?,CURDATE(),?,?)",
      [safe_first_name, safe_last_name, email, phone, salary, role]
    );

    // Auto-create login account for the new employee with default password 'password123'
    const defaultPasswordHash = await bcrypt.hash('password123', 10);
    await pool.execute(
      'INSERT INTO users (email, password_hash, role) VALUES (?,?,?)',
      [email, defaultPasswordHash, role]
    );

    res.status(201).json({ id: result.insertId, name, email, phone: req.body.phone, salary, role });
  } catch (err) {
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'An employee with this email already exists.' });
    }
    res.status(500).json({ error: 'Failed to create employee' });
  }
};

// Retrieve all employees
exports.getAllEmployees = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM employees');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch employees' });
  }
};

// Retrieve a single employee by ID
exports.getEmployeeById = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.execute('SELECT * FROM employees WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Employee not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch employee' });
  }
};

// Update an employee
exports.updateEmployee = async (req, res) => {
  const { id } = req.params;
  const { name, email, salary, role } = req.body;

  // Build dynamic update clauses
  const fields = [];
  const values = [];

  if (name) {
    const [first_name, ...rest] = name.split(' ');
    const last_name = rest.join(' ');
    fields.push('first_name = ?', 'last_name = ?');
    values.push(first_name, last_name);
  }
  if (email) { fields.push('email = ?'); values.push(email); }
  if (salary !== undefined) { fields.push('salary = ?'); values.push(salary); }
  if (role) { fields.push('role = ?'); values.push(role); }

  if (fields.length === 0) {
    return res.status(400).json({ error: 'No fields provided for update' });
  }

  const sql = `UPDATE employees SET ${fields.join(', ')} WHERE id = ?`;
  values.push(id);

  try {
    const [result] = await pool.execute(sql, values);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Employee not found' });
    res.json({ message: 'Employee updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update employee' });
  }
};

// Delete an employee
exports.deleteEmployee = async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.execute('DELETE FROM employees WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Employee not found' });
    res.json({ message: 'Employee deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete employee' });
  }
};
