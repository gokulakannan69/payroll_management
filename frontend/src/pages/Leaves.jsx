import React, { useEffect, useState } from 'react';
import api from '../utils/api';

function Leaves() {
  const [leaves, setLeaves] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({ employee_id: '', start_date: '', end_date: '' });
  const [error, setError] = useState(null);

  // Fetch leaves
  const fetchLeaves = async () => {
    try {
      const res = await api.get('/api/leaves');
      setLeaves(res.data);
    } catch (e) {
      console.error(e);
      setError('Failed to load leaves');
    }
  };

  const userRole = localStorage.getItem('userRole') || 'employee';

  // Fetch employees for selector (only if admin/hr/manager)
  const fetchEmployees = async () => {
    if (userRole === 'employee') return;
    try {
      const res = await api.get('/api/employees');
      setEmployees(res.data);
    } catch (e) {
      console.error('Failed to load employees', e);
    }
  };

  useEffect(() => {
    fetchLeaves();
    fetchEmployees();
  }, []);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const submitForm = async e => {
    e.preventDefault();
    try {
      await api.post('/api/leaves', { ...form, status: 'pending' });
      setForm({ employee_id: '', start_date: '', end_date: '', reason: '' });
      fetchLeaves();
    } catch (e) {
      console.error(e);
      setError('Unable to apply leave');
    }
  };

  const approveLeave = async id => {
    try {
      await api.put(`/api/leaves/${id}`, { status: 'approved' });
      fetchLeaves();
    } catch (e) {
      console.error(e);
      setError('Failed to approve leave');
    }
  };

  // Helper to format date strings
  const formatDate = iso => {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <div className="container" style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '2rem' }}>Leave Management</h1>
      {error && (
        <div className="card error" style={{ padding: '1rem', marginBottom: '1rem', backgroundColor: '#fee', border: '1px solid #fcc', borderRadius: '4px' }}>
          {error}
        </div>
      )}
      <form onSubmit={submitForm} className="card" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', padding: '1rem', border: '1px solid #ccc', marginBottom: '2rem' }}>
        {userRole !== 'employee' && (
          <select name="employee_id" value={form.employee_id} onChange={handleChange} required style={{ padding: '0.5rem', gridColumn: 'span 2' }}>
            <option value="" disabled>Select Employee</option>
            {employees.map(emp => (
              <option key={emp.id} value={emp.id}>
                {emp.first_name} {emp.last_name} (ID: {emp.id})
              </option>
            ))}
          </select>
        )}
        <input type="date" name="start_date" value={form.start_date} onChange={handleChange} required style={{ padding: '0.5rem' }} />
        <input type="date" name="end_date" value={form.end_date} onChange={handleChange} required style={{ padding: '0.5rem' }} />
        <textarea name="reason" placeholder="Reason for leave" value={form.reason} onChange={handleChange} required style={{ padding: '0.5rem', gridColumn: 'span 2', minHeight: '80px' }} />
        <button type="submit" className="button" style={{ gridColumn: 'span 2', padding: '0.75rem', cursor: 'pointer' }}>Apply Leave</button>
      </form>
      <table className="card" style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
        <thead>
          <tr style={{ backgroundColor: '#f4f4f4' }}>
            <th style={{ padding: '0.75rem', borderBottom: '2px solid #ccc' }}>ID</th>
            <th style={{ padding: '0.75rem', borderBottom: '2px solid #ccc' }}>Employee ID</th>
            <th style={{ padding: '0.75rem', borderBottom: '2px solid #ccc' }}>Period</th>
            <th style={{ padding: '0.75rem', borderBottom: '2px solid #ccc' }}>Status</th>
            {userRole !== 'employee' && (
              <th style={{ padding: '0.75rem', borderBottom: '2px solid #ccc' }}>Actions</th>
            )}
          </tr>
        </thead>
        <tbody>
          {leaves.map(l => (
            <tr key={l.id} style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: '0.75rem' }}>{l.id}</td>
              <td style={{ padding: '0.75rem' }}>{l.employee_id}</td>
              <td style={{ padding: '0.75rem' }}>{formatDate(l.start_date)} → {formatDate(l.end_date)}</td>
              <td style={{ padding: '0.75rem' }}>{l.status}</td>
              {userRole !== 'employee' && (
                <td style={{ padding: '0.75rem' }}>
                  {l.status === 'pending' && (
                    <button className="button" onClick={() => approveLeave(l.id)}>Approve</button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Leaves;
