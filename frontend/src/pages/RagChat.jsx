import React, { useState } from 'react';
import axios from 'axios';

export default function RagChat() {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]); // {role:'user'|'assistant', text, sources}
  const [loading, setLoading] = useState(false);

  const sendQuestion = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    const userMsg = { role: 'user', text: question };
    setMessages((m) => [...m, userMsg]);
    setLoading(true);
    try {
      const { data } = await axios.post('/api/rag/query', { question });
      const assistantMsg = {
        role: 'assistant',
        text: data.answer,
        sources: data.sources,
      };
      setMessages((m) => [...m, assistantMsg]);
    } catch (err) {
      console.error(err);
      setMessages((m) => [...m, { role: 'assistant', text: 'Error: could not get answer.' }]);
    } finally {
      setLoading(false);
      setQuestion('');
    }
  };

  const renderSources = (sources) => {
    if (!sources || sources.length === 0) return null;
    return (
      <div style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: '#555' }}>
        Sources:{' '}
        {sources.map((s, i) => (
          <span key={i} style={{ marginRight: '0.5rem' }}>
            [{s.table}:{s.id}]
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className="container" style={{ maxWidth: '800px', margin: '2rem auto' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '1rem' }}>HR Assistant (RAG)</h2>
      <div
        className="chatBox"
        style={{
          border: '1px solid #ccc',
          borderRadius: '4px',
          padding: '1rem',
          minHeight: '300px',
          maxHeight: '500px',
          overflowY: 'auto',
          backgroundColor: '#fafafa',
        }}
      >
        {messages.map((msg, idx) => (
          <div key={idx} style={{ marginBottom: '1rem' }}>
            <strong>{msg.role === 'user' ? 'You' : 'Assistant'}:</strong>
            <p style={{ margin: '0.25rem 0' }}>{msg.text}</p>
            {msg.role === 'assistant' && renderSources(msg.sources)}
          </div>
        ))}
        {loading && <p>Thinking…</p>}
      </div>
      <form onSubmit={sendQuestion} style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
        <input
          type="text"
          placeholder="Ask a payroll/leave question…"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          disabled={loading}
          style={{ flex: 1, padding: '0.5rem' }}
        />
        <button type="submit" disabled={loading} className="button" style={{ padding: '0.5rem 1rem' }}>
          Send
        </button>
      </form>
    </div>
  );
}
