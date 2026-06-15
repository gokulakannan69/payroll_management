import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import api from '../utils/api';
import { useNavigate } from 'react-router-dom';
import './ChatBot.css';

const SUGGESTIONS = [
  'Who is employee 3?',
  'Show all employees',
  'How many leaves are pending?',
  'Show payroll summary',
];

function ChatBot() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatLogRef = useRef(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (chatLogRef.current) {
      chatLogRef.current.scrollTop = chatLogRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const msgText = text || input.trim();
    if (!msgText) return;

    const userMsg = { role: 'user', content: msgText };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post('/api/rag/query', { question: msgText });
      const botMsg = {
        role: 'assistant',
        content: res.data.answer || 'No answer received.',
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.error(err);
      const errorMsg = {
        role: 'assistant',
        content: '⚠️ Sorry, something went wrong. Please try again.',
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const handleSuggestion = (text) => {
    sendMessage(text);
  };

  return (
    <div className="chatbot-wrapper">
      {/* Header */}
      <div className="chatbot-header">
        <div className="chatbot-header-avatar">🤖</div>
        <div className="chatbot-header-info">
          <h2 className="chatbot-header-title">AI Assistant</h2>
          <div className="chatbot-header-status">
            <span className="status-dot"></span>
            <span>Online — Payroll Assistant</span>
          </div>
        </div>
        <button
          onClick={() => navigate('/')}
          className="chatbot-close-btn"
          title="Close"
        >
          ✕
        </button>
      </div>

      {/* Chat Log */}
      <div className="chatbot-log" ref={chatLogRef}>
        {/* Welcome Card (only when no messages) */}
        {messages.length === 0 && !loading && (
          <div className="chatbot-welcome">
            <span className="chatbot-welcome-emoji">👋</span>
            <h3>Hello! I'm your Payroll AI</h3>
            <p>
              I can look up employees, check leave statuses, show payroll
              details, and answer HR questions. Try asking me something!
            </p>
            <div className="chatbot-suggestions">
              {SUGGESTIONS.map((s, i) => (
                <button
                  key={i}
                  className="suggestion-chip"
                  onClick={() => handleSuggestion(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Messages */}
        {messages.map((msg, idx) => (
          <div key={idx} className={`chat-message ${msg.role}`}>
            <div className="msg-avatar">
              {msg.role === 'user' ? '👤' : '🤖'}
            </div>
            <div className="msg-bubble">
              {msg.role === 'assistant' ? (
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              ) : (
                msg.content
              )}
            </div>
          </div>
        ))}

        {/* Typing Indicator */}
        {loading && (
          <div className="typing-indicator">
            <div className="msg-avatar" style={{
              background: 'linear-gradient(135deg, #e0e7ff, #c7d2fe)',
              color: '#4f46e5',
              width: 28, height: 28, borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.8rem'
            }}>🤖</div>
            <div className="typing-bubble">
              <span className="typing-dot"></span>
              <span className="typing-dot"></span>
              <span className="typing-dot"></span>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="chatbot-input-area">
        <form onSubmit={handleSubmit} className="chatbot-input-form">
          <input
            type="text"
            className="chatbot-input"
            placeholder="Ask about employees, payroll, leaves..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            autoFocus
          />
          <button
            type="submit"
            className="chatbot-send-btn"
            disabled={loading || !input.trim()}
            title="Send"
          >
            ➤
          </button>
        </form>
      </div>
    </div>
  );
}

export default ChatBot;
