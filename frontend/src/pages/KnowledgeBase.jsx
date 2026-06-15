import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';

function KnowledgeBase() {
  const [activeTab, setActiveTab] = useState('upload');

  // Upload state
  const [content, setContent] = useState('');
  const [accessLevel, setAccessLevel] = useState('public');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  // Logs state
  const [logs, setLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [logsError, setLogsError] = useState(null);

  const fetchLogs = useCallback(async () => {
    setLogsLoading(true);
    setLogsError(null);
    try {
      const res = await api.get('/api/rag/logs');
      setLogs(res.data);
    } catch (err) {
      setLogsError('Failed to load query logs.');
    } finally {
      setLogsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'logs') fetchLogs();
  }, [activeTab, fetchLogs]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setLoading(true);
    setMessage(null);
    setError(null);
    try {
      const res = await api.post('/api/rag/upload', { content, accessLevel });
      setMessage(res.data.message || 'Document successfully added to Knowledge Base.');
      setContent('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to upload document.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const roleBadgeStyle = (role) => ({
    display: 'inline-block',
    padding: '2px 10px',
    borderRadius: '999px',
    fontSize: '0.75rem',
    fontWeight: '700',
    backgroundColor: role === 'admin' ? '#6c47ff22' : role === 'hr' ? '#00b89422' : '#f59e0b22',
    color: role === 'admin' ? '#6c47ff' : role === 'hr' ? '#00b894' : '#b45309',
    border: `1px solid ${role === 'admin' ? '#6c47ff55' : role === 'hr' ? '#00b89455' : '#f59e0b55'}`,
  });

  return (
    <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto', fontFamily: 'inherit' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '0.5rem', fontSize: '1.75rem', fontWeight: '800' }}>
        🧠 Knowledge Base
      </h1>
      <p style={{ textAlign: 'center', color: '#888', marginBottom: '2rem' }}>
        Manage AI knowledge and review what employees are asking.
      </p>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0', borderBottom: '2px solid #e5e7eb', marginBottom: '2rem' }}>
        {[
          { id: 'upload', label: '📄 Upload Documents' },
          { id: 'logs', label: '💬 Employee Questions' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '0.75rem 1.5rem',
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              fontWeight: activeTab === tab.id ? '700' : '500',
              color: activeTab === tab.id ? '#6c47ff' : '#888',
              borderBottom: activeTab === tab.id ? '3px solid #6c47ff' : '3px solid transparent',
              marginBottom: '-2px',
              fontSize: '0.95rem',
              transition: 'all 0.2s',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Upload Tab */}
      {activeTab === 'upload' && (
        <div className="card" style={{ padding: '2rem' }}>
          <p style={{ marginBottom: '1.5rem', color: '#666', fontSize: '0.95rem' }}>
            Paste document text below. The AI Assistant will use this information to answer questions based on the access level you choose.
          </p>

          {message && (
            <div style={{ backgroundColor: '#e6ffe6', border: '1px solid #b3ffb3', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', color: '#006600', fontWeight: '600' }}>
              ✅ {message}
            </div>
          )}
          {error && (
            <div style={{ backgroundColor: '#fff0f0', border: '1px solid #fcc', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', color: '#c00', fontWeight: '600' }}>
              ❌ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '700', fontSize: '0.9rem', color: '#444' }}>
                Access Level
              </label>
              <select
                value={accessLevel}
                onChange={(e) => setAccessLevel(e.target.value)}
                style={{ width: '100%', padding: '0.65rem 1rem', border: '1.5px solid #ddd', borderRadius: '8px', fontSize: '0.95rem', background: '#fafafa' }}
              >
                <option value="public">🌐 Public — All Employees can ask about this</option>
                <option value="confidential">🔒 Confidential — Admins & HR only</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '700', fontSize: '0.9rem', color: '#444' }}>
                Document Content
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Paste company policy, rules, or any textual information here..."
                style={{ width: '100%', padding: '0.85rem 1rem', minHeight: '280px', border: '1.5px solid #ddd', borderRadius: '8px', fontFamily: 'inherit', fontSize: '0.95rem', resize: 'vertical', background: '#fafafa', boxSizing: 'border-box' }}
                required
              />
            </div>

            <button
              type="submit"
              className="button"
              style={{ padding: '0.85rem', cursor: 'pointer', fontWeight: '700', fontSize: '1rem', borderRadius: '8px' }}
              disabled={loading}
            >
              {loading ? '⏳ Uploading & Embedding...' : '🚀 Upload to Knowledge Base'}
            </button>
          </form>
        </div>
      )}

      {/* Logs Tab */}
      {activeTab === 'logs' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <p style={{ color: '#666', margin: 0, fontSize: '0.95rem' }}>
              Showing the last <strong>200</strong> questions asked by users across all roles.
            </p>
            <button
              onClick={fetchLogs}
              style={{ padding: '0.5rem 1.25rem', border: '1.5px solid #6c47ff', borderRadius: '8px', background: '#6c47ff11', color: '#6c47ff', fontWeight: '700', cursor: 'pointer', fontSize: '0.85rem' }}
            >
              🔄 Refresh
            </button>
          </div>

          {logsLoading && (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#888' }}>Loading queries...</div>
          )}
          {logsError && (
            <div style={{ backgroundColor: '#fff0f0', border: '1px solid #fcc', padding: '1rem', borderRadius: '8px', color: '#c00' }}>❌ {logsError}</div>
          )}

          {!logsLoading && !logsError && logs.length === 0 && (
            <div style={{ textAlign: 'center', padding: '4rem 2rem', color: '#aaa', background: '#fafafa', borderRadius: '12px', border: '1.5px dashed #e5e7eb' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>💬</div>
              <p style={{ fontWeight: '600', fontSize: '1rem' }}>No questions logged yet.</p>
              <p style={{ fontSize: '0.88rem' }}>Questions from employees will appear here once they start using the AI Assistant.</p>
            </div>
          )}

          {!logsLoading && logs.length > 0 && (
            <div className="card" style={{ overflow: 'hidden', padding: 0 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f9f7ff', borderBottom: '2px solid #e5e7eb' }}>
                    <th style={{ padding: '0.85rem 1.25rem', textAlign: 'left', fontWeight: '700', fontSize: '0.82rem', color: '#6c47ff', textTransform: 'uppercase', letterSpacing: '0.05em', width: '35%' }}>User</th>
                    <th style={{ padding: '0.85rem 1.25rem', textAlign: 'left', fontWeight: '700', fontSize: '0.82rem', color: '#6c47ff', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Question Asked</th>
                    <th style={{ padding: '0.85rem 1.25rem', textAlign: 'right', fontWeight: '700', fontSize: '0.82rem', color: '#6c47ff', textTransform: 'uppercase', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>When</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log, i) => (
                    <tr key={log.id} style={{ borderBottom: i < logs.length - 1 ? '1px solid #f0f0f0' : 'none', background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                      <td style={{ padding: '0.85rem 1.25rem' }}>
                        <div style={{ fontWeight: '600', fontSize: '0.88rem', color: '#333', marginBottom: '4px' }}>{log.user_email}</div>
                        <span style={roleBadgeStyle(log.user_role)}>{log.user_role}</span>
                      </td>
                      <td style={{ padding: '0.85rem 1.25rem', fontSize: '0.93rem', color: '#444', lineHeight: '1.5' }}>{log.question}</td>
                      <td style={{ padding: '0.85rem 1.25rem', fontSize: '0.8rem', color: '#999', textAlign: 'right', whiteSpace: 'nowrap' }}>{formatDate(log.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default KnowledgeBase;
