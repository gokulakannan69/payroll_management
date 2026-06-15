import React, { useEffect, useState } from 'react';
import api from '../utils/api';

function Payroll() {
  const [payrolls, setPayrolls] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({ employee_id: '', month: '', year: '', basic_salary: '' });
  const userRole = localStorage.getItem('userRole') || 'employee';

  // Fetch employee list for selector (only if admin/hr/manager)
  const fetchEmployees = async () => {
    if (userRole === 'employee') return;
    try {
      const res = await api.get('/api/employees');
      setEmployees(res.data);
    } catch (e) {
      console.error('Failed to load employees', e);
    }
  };
  const [error, setError] = useState(null);

  const fetchPayrolls = async () => {
    try {
      const res = await api.get('/api/payroll');
      setPayrolls(res.data);
      setError(null);
    } catch (e) {
      console.error(e);
      setError('Failed to load payroll data.');
    }
  };

  useEffect(() => {
    fetchPayrolls();
    fetchEmployees();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submitForm = async (e) => {
    e.preventDefault();
    try {
      const { basic_salary } = form;
      const allowances = Number(basic_salary) * 0.1;
      const deductions = Number(basic_salary) * 0.05;
      const tax = Number(basic_salary) * 0.12;
      const net = Number(basic_salary) + allowances - deductions - tax;
      await api.post('/api/payroll', { ...form, allowances, deductions, tax });
      setForm({ employee_id: '', month: '', year: '', basic_salary: '' });
      fetchPayrolls();
    } catch (e) {
      console.error(e);
      setError('Unable to generate payroll.');
    }
  };

  return (
    <div className="container" style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '2rem' }}>
        {userRole === 'employee' ? 'My Payroll' : 'Payroll Management System'}
      </h1>
      {error && <div className="card error" style={{ padding: '1rem', marginBottom: '1rem', backgroundColor: '#fee', border: '1px solid #fcc', borderRadius: '4px' }}>{error}</div>}
      
      {userRole !== 'employee' && (
        <form onSubmit={submitForm} className="card" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem', padding: '1rem', border: '1px solid #ccc' }}>
        <select name="employee_id" value={form.employee_id} onChange={handleChange} required style={{ padding: '0.5rem' }}>
          <option value="" disabled>Select Employee</option>
          {employees.map(emp => (
            <option key={emp.id} value={emp.id}>{emp.first_name} {emp.last_name} (ID: {emp.id})</option>
          ))}
        </select>
        <input name="month" placeholder="Month (1-12)" value={form.month} onChange={handleChange} required style={{ padding: '0.5rem' }} />
        <input name="year" placeholder="Year" value={form.year} onChange={handleChange} required style={{ padding: '0.5rem' }} />
        <input name="basic_salary" placeholder="Basic Salary" value={form.basic_salary} onChange={handleChange} required style={{ padding: '0.5rem' }} />
        <button type="submit" className="button" style={{ gridColumn: 'span 2', padding: '0.75rem', cursor: 'pointer' }}>Generate Payroll</button>
      </form>
      )}
      <table className="card" style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
        <thead>
          <tr style={{ backgroundColor: '#f4f4f4', textAlign: 'left' }}>
            <th style={{ padding: '0.75rem', borderBottom: '2px solid #ccc' }}>ID</th>
            <th style={{ padding: '0.75rem', borderBottom: '2px solid #ccc' }}>Emp ID</th>
            <th style={{ padding: '0.75rem', borderBottom: '2px solid #ccc' }}>Month/Year</th>
            <th style={{ padding: '0.75rem', borderBottom: '2px solid #ccc' }}>Allowances</th>
            <th style={{ padding: '0.75rem', borderBottom: '2px solid #ccc' }}>Deductions</th>
            <th style={{ padding: '0.75rem', borderBottom: '2px solid #ccc' }}>Tax</th>
            <th style={{ padding: '0.75rem', borderBottom: '2px solid #ccc' }}>Net Salary</th>
          </tr>
        </thead>
        <tbody>
          {payrolls.map(p => (
            <tr key={p.id} style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: '0.75rem' }}>{p.id}</td>
              <td style={{ padding: '0.75rem' }}>{p.employee_id}</td>
              <td style={{ padding: '0.75rem' }}>{p.month}/{p.year}</td>
              <td style={{ padding: '0.75rem' }}>{Number(p.allowances).toFixed(2)}</td>
              <td style={{ padding: '0.75rem' }}>{Number(p.deductions).toFixed(2)}</td>
              <td style={{ padding: '0.75rem' }}>{Number(p.tax).toFixed(2)}</td>
              <td style={{ padding: '0.75rem', fontWeight: 'bold' }}>{Number(p.net_salary).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Payroll;
