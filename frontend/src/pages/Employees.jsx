import React, { useEffect, useState } from 'react';
import api from '../utils/api';


function Employees() {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', phone: '', salary: '', role: '' });
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [clickTime, setClickTime] = useState(null);


  const fetchEmployees = async () => {
    try {
      const res = await api.get('/api/employees');
      setEmployees(res.data);
      setError(null);
    } catch (e) {
      console.error(e);
      setError('Failed to load employees. Ensure the backend is running.');
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submitForm = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, salary: Number(form.salary), role: form.role };
      if (editingId) {
        await api.put(`/api/employees/${editingId}`, payload);
      } else {
        await api.post('/api/employees', payload);
      }
      setForm({ name: '', email: '', phone: '', salary: '', role: '' });
      setEditingId(null);
      fetchEmployees();
    } catch (e) {
      console.error(e);
      const serverMsg = e?.response?.data?.error;
      setError(serverMsg ? `Unable to save employee: ${serverMsg}` : 'Unable to save employee.');
    }
  };

  const editEmployee = (emp) => {
    setForm({
      name: `${emp.first_name || ''} ${emp.last_name || ''}`.trim(),
      email: emp.email,
      phone: emp.phone || '',
      salary: emp.salary || '',
      role: emp.role || ''
    });
    setEditingId(emp.id);
  };

  const deleteEmployee = async (id) => {
    try {
      await api.delete(`/api/employees/${id}`);
      fetchEmployees();
    } catch (e) {
      console.error(e);
      setError('Unable to delete employee.');
    }
  };

  return (
    <div className="container">
      <h1>Employee Management</h1>
      {error && <div className="card error" style={{ marginBottom: '1rem' }}>{error}</div>}
          {/* Employee Form */}
          <form onSubmit={submitForm} className="card" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem', padding: '1rem', border: '1px solid #ccc' }}>
            <label htmlFor="name" style={{ marginBottom: '0.25rem' }}>Name</label>
            <input id="name" name="name" placeholder="Name" value={form.name} onChange={handleChange} required style={{ padding: '0.5rem' }} />
            <label htmlFor="email" style={{ marginBottom: '0.25rem' }}>Email</label>
            <input id="email" name="email" placeholder="Email" value={form.email} onChange={handleChange} required style={{ padding: '0.5rem' }} />
            <label htmlFor="phone" style={{ marginBottom: '0.25rem' }}>Phone</label>
            <input id="phone" name="phone" placeholder="Phone" value={form.phone} onChange={handleChange} style={{ padding: '0.5rem' }} />
            <label htmlFor="role" style={{ marginBottom: '0.25rem' }}>Select Role</label>
            <select id="role" name="role" value={form.role} onChange={handleChange} required style={{ padding: '0.5rem' }}>
              <option value="" disabled>Select Role</option>
              <option value="employee">Employee</option>
              <option value="manager">Manager</option>
              <option value="hr">HR</option>
            </select>
            <label htmlFor="salary" style={{ marginBottom: '0.25rem' }}>Salary</label>
            <input id="salary" name="salary" placeholder="Salary" type="number" value={form.salary} onChange={handleChange} required style={{ padding: '0.5rem' }} />
            <button type="submit" className="btn-primary" style={{ gridColumn: 'span 2', padding: '0.75rem', cursor: 'pointer' }}>{editingId ? 'Update Employee' : 'Add Employee'}</button>
          </form>
      <table className="card modern-table" style={{ width: '100%', marginTop: '1rem' }}>
        <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Salary</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
        </thead>
        <tbody>
          {employees.map((emp) => (
            <tr key={emp.id}>
                <td>{`${emp.first_name || ''} ${emp.last_name || ''}`.trim()}</td>
                <td>{emp.email}</td>
                <td>{emp.phone || '—'}</td>
                <td>{emp.salary}</td>
                <td>{emp.role}</td>
                <td>
                  <button className="btn-secondary" onClick={() => editEmployee(emp)}>Edit</button>
                  <button className="btn-danger" onClick={() => deleteEmployee(emp.id)} style={{ marginLeft: '0.5rem' }}>Delete</button>
                </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Employees;


