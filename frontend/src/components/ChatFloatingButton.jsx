import React, { useState } from 'react';
import ChatBot from '../pages/ChatBot';
import './ChatFloatingButton.css';

function ChatFloatingButton() {
  const [open, setOpen] = useState(false);
  const token = localStorage.getItem('authToken');
  if (!token) return null; // show only for logged‑in users

  return (
    <>
      {!open && (
        <button
          className="floating-chat-btn"
          onClick={() => setOpen(true)}
          title="AI Assistant"
        >
          🤖
        </button>
      )}
      {open && (
        <div className="chat-modal">
          <div className="chat-header">
            <span>AI Assistant</span>
            <button className="close-btn" onClick={() => setOpen(false)}>
              ✕
            </button>
          </div>
          <div className="chat-body">
            <ChatBot />
          </div>
        </div>
      )}
    </>
  );
}

export default ChatFloatingButton;
