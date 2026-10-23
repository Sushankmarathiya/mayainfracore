import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, Bot, Shield, User, Clock, Building } from 'lucide-react';
import { useChat } from '../hooks/useChat';
import { useAuth } from '../hooks/useAuth';
import { formatTimeAgo } from '../utils/formatters';

const ChatPage = () => {
  const [inputText, setInputText] = useState('');
  const { messages, loading, sendMessage } = useChat();
  const { user, admin } = useAuth();
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    const text = inputText;
    setInputText('');
    await sendMessage(text);
  };

  return (
    <div style={{ maxWidth: '960px', margin: '40px auto 80px', padding: '0 24px' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '2.2rem', color: 'var(--primary)' }}>Real-Time Support & Property Advisory</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Direct channel with Maya Infracore's client relationship team. Ask questions regarding project handovers, pricing, financing, or customized requirements.
        </p>
      </div>

      <div
        style={{
          background: '#ffffff',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-lg)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          height: '650px'
        }}
      >
        {/* Chat Header */}
        <div
          style={{
            padding: '20px 24px',
            background: 'linear-gradient(135deg, var(--primary), #1e293b)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '12px',
                background: 'var(--accent)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff'
              }}
            >
              <MessageSquare size={24} />
            </div>
            <div>
              <div style={{ fontWeight: '700', fontSize: '1.1rem' }}>Maya Advisory Live Desk</div>
              <div style={{ fontSize: '0.8rem', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }} />
                Real-time active connection
              </div>
            </div>
          </div>
          <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>
            {admin ? `Rep: ${admin.name}` : user ? `User: ${user.name || user.phone}` : 'Guest Visitor'}
          </div>
        </div>

        {/* Message Thread */}
        <div
          style={{
            flex: 1,
            padding: '24px',
            overflowY: 'auto',
            background: '#f8fafc',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}
        >
          {loading ? (
            <div style={{ textAlign: 'center', margin: 'auto', color: 'var(--text-muted)' }}>
              Loading message history...
            </div>
          ) : messages.length === 0 ? (
            <div style={{ textAlign: 'center', margin: 'auto', color: 'var(--text-muted)' }}>
              <Bot size={48} style={{ color: 'var(--accent)', margin: '0 auto 12px' }} />
              <h3>Welcome to Maya Infracore Live Support</h3>
              <p style={{ maxWidth: '400px', margin: '8px auto', fontSize: '0.9rem' }}>
                Type your inquiry below to connect with an executive advisor in real time.
              </p>
            </div>
          ) : (
            messages.map((m) => {
              const isMe =
                (admin && m.senderType === 'admin') ||
                (!admin && m.senderType === 'user');

              return (
                <div
                  key={m._id || Math.random()}
                  style={{
                    alignSelf: isMe ? 'flex-end' : 'flex-start',
                    maxWidth: '75%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: isMe ? 'flex-end' : 'flex-start'
                  }}
                >
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-light)', marginBottom: '3px' }}>
                    {m.senderName} {m.senderType === 'admin' ? '🛡️ (Advisor)' : ''}
                  </span>
                  <div
                    style={{
                      padding: '12px 18px',
                      borderRadius: '16px',
                      fontSize: '0.92rem',
                      lineHeight: '1.5',
                      background: isMe ? 'var(--primary)' : '#ffffff',
                      color: isMe ? '#ffffff' : 'var(--text-main)',
                      border: isMe ? 'none' : '1px solid var(--border-color)',
                      boxShadow: 'var(--shadow-sm)'
                    }}
                  >
                    {m.message}
                  </div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-light)', marginTop: '3px' }}>
                    {formatTimeAgo(m.createdAt)}
                  </span>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <form
          onSubmit={handleSend}
          style={{
            padding: '16px 20px',
            borderTop: '1px solid var(--border-color)',
            background: '#ffffff',
            display: 'flex',
            gap: '12px'
          }}
        >
          <input
            type="text"
            className="form-input"
            style={{ flex: 1, padding: '12px 16px' }}
            placeholder="Type your question or query here..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="btn btn-accent"
            style={{ padding: '0 24px' }}
          >
            <Send size={18} /> Send
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatPage;

