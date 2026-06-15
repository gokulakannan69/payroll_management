import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import './Dashboard.css'; // Reuse basic styling

function ApiKeysManager() {
  const [keys, setKeys] = useState([]);
  const [form, setForm] = useState({ name: '', key_value: '' });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const fetchKeys = async () => {
    try {
      const res = await api.get('/api/keys');
      setKeys(res.data);
    } catch (e) {
      console.error(e);
      setError('Failed to load API keys');
    }
  };

  useEffect(() => {
    fetchKeys();
  }, []);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submitForm = async e => {
    e.preventDefault();
    try {
      await api.post('/api/keys', form);
      setForm({ name: '', key_value: '' });
      setSuccess('API key added successfully');
      setError(null);
      fetchKeys();
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to add API key');
      setSuccess(null);
    }
  };

  const toggleActive = async (id, currentStatus) => {
    try {
      await api.put(`/api/keys/${id}/active`, { is_active: !currentStatus });
      fetchKeys();
    } catch (e) {
      setError('Failed to update API key status');
    }
  };

  const deleteKey = async (id) => {
    if (!window.confirm('Are you sure you want to delete this API key?')) return;
    try {
      await api.delete(`/api/keys/${id}`);
      fetchKeys();
    } catch (e) {
      setError('Failed to delete API key');
    }
  };

  return (
    <div className="container" style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '2rem' }}>API Key Manager</h1>
      {error && <div className="card error" style={{ padding: '1rem', marginBottom: '1rem', backgroundColor: '#fee', border: '1px solid #fcc', borderRadius: '4px' }}>{error}</div>}
      {success && <div className="card success" style={{ padding: '1rem', marginBottom: '1rem', backgroundColor: '#efe', border: '1px solid #cfc', borderRadius: '4px' }}>{success}</div>}
      
      <form onSubmit={submitForm} className="card" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem', padding: '1rem', border: '1px solid #ccc', marginBottom: '2rem' }}>
        <input name="name" placeholder="Key Name (e.g., Production Key)" value={form.name} onChange={handleChange} required style={{ padding: '0.5rem' }} />
        <input name="key_value" placeholder="Paste Gemini API Key here" type="password" value={form.key_value} onChange={handleChange} required style={{ padding: '0.5rem' }} />
        <button type="submit" className="button" style={{ gridColumn: 'span 2', padding: '0.75rem', cursor: 'pointer' }}>Add API Key</button>
      </form>

      <table className="card" style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
        <thead>
          <tr style={{ backgroundColor: '#f4f4f4', textAlign: 'left' }}>
            <th style={{ padding: '0.75rem', borderBottom: '2px solid #ccc' }}>Name</th>
            <th style={{ padding: '0.75rem', borderBottom: '2px solid #ccc' }}>Key Value (Masked)</th>
            <th style={{ padding: '0.75rem', borderBottom: '2px solid #ccc' }}>Status</th>
            <th style={{ padding: '0.75rem', borderBottom: '2px solid #ccc' }}>Added At</th>
            <th style={{ padding: '0.75rem', borderBottom: '2px solid #ccc' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {keys.map(k => (
            <tr key={k.id} style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: '0.75rem' }}>{k.name}</td>
              <td style={{ padding: '0.75rem' }}>{k.key_value}</td>
              <td style={{ padding: '0.75rem' }}>
                <span style={{ padding: '0.25rem 0.5rem', borderRadius: '4px', backgroundColor: k.is_active ? '#d4edda' : '#f8d7da', color: k.is_active ? '#155724' : '#721c24' }}>
                  {k.is_active ? 'Active' : 'Inactive'}
                </span>
                {k.is_env && (
                  <span style={{ marginLeft: '0.5rem', fontSize: '0.75rem', padding: '0.2rem 0.4rem', backgroundColor: '#e2e3e5', color: '#383d41', borderRadius: '4px' }}>System</span>
                )}
              </td>
              <td style={{ padding: '0.75rem' }}>{new Date(k.created_at).toLocaleDateString()}</td>
              <td style={{ padding: '0.75rem' }}>
                {!k.is_env && (
                  <>
                    <button onClick={() => toggleActive(k.id, k.is_active)} className="button" style={{ marginRight: '0.5rem', backgroundColor: k.is_active ? '#6c757d' : '#28a745' }}>
                      {k.is_active ? 'Disable' : 'Enable'}
                    </button>
                    <button onClick={() => deleteKey(k.id)} className="button" style={{ backgroundColor: '#dc3545' }}>Delete</button>
                  </>
                )}
              </td>
            </tr>
          ))}
          {keys.length === 0 && (
            <tr><td colSpan="5" style={{ padding: '1rem', textAlign: 'center' }}>No API keys configured.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default ApiKeysManager;
