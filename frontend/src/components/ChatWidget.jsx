import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User, Building, Shield } from 'lucide-react';
import { useChat } from '../hooks/useChat';
import { useAuth } from '../hooks/useAuth';
import { formatTimeAgo } from '../utils/formatters';

const ChatWidget = ({ propertyContext = null }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const { messages, loading, sendMessage } = useChat();
  const { user, admin } = useAuth();
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const text = inputText;
    setInputText('');
    await sendMessage(text, propertyContext ? propertyContext._id : null);
  };

  return (
    <div className="floating-chat-container">
      {isOpen && (
        <div className="chat-widget-box">
          {/* Header */}
          <div
            style={{
              padding: '16px 20px',
              background: 'linear-gradient(135deg, var(--primary), #1e293b)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: 'var(--accent)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff'
                }}
              >
                <MessageSquare size={18} />
              </div>
              <div>
                <div style={{ fontWeight: '700', fontSize: '0.95rem' }}>Maya Live Support</div>
                <div style={{ fontSize: '0.75rem', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }} />
                  Online & ready to help
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              style={{ background: 'transparent', color: '#cbd5e1', cursor: 'pointer', padding: '4px' }}
            >
              <X size={18} />
            </button>
          </div>

          {/* Property Context Pill if asking about specific listing */}
          {propertyContext && (
            <div
              style={{
                padding: '8px 16px',
                background: '#f8fafc',
                borderBottom: '1px solid var(--border-color)',
                fontSize: '0.78rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                color: 'var(--text-muted)'
              }}
            >
              <Building size={14} style={{ color: 'var(--accent)' }} />
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                Context: <strong>{propertyContext.title}</strong>
              </span>
            </div>
          )}

          {/* Message List */}
          <div
            style={{
              flex: 1,
              padding: '16px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              background: '#f8fafc'
            }}
          >
            {messages.length === 0 ? (
              <div style={{ textAlign: 'center', margin: 'auto', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                <Bot size={36} style={{ color: 'var(--accent)', margin: '0 auto 10px', display: 'block' }} />
                <strong>Need help finding your dream property?</strong>
                <p style={{ marginTop: '4px', fontSize: '0.78rem', color: 'var(--text-light)' }}>
                  Ask our real estate consultants questions about listings, pricing, site visits, or home loans.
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
                      maxWidth: '82%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: isMe ? 'flex-end' : 'flex-start'
                    }}
                  >
                    <span style={{ fontSize: '0.68rem', color: 'var(--text-light)', marginBottom: '2px', padding: '0 4px' }}>
                      {m.senderName} {m.senderType === 'admin' ? '(Advisor)' : ''}
                    </span>
                    <div
                      style={{
                        padding: '10px 14px',
                        borderRadius: '14px',
                        fontSize: '0.85rem',
                        lineHeight: '1.4',
                        background: isMe
                          ? 'linear-gradient(135deg, var(--primary), #1e293b)'
                          : '#ffffff',
                        color: isMe ? '#ffffff' : 'var(--text-main)',
                        boxShadow: 'var(--shadow-sm)',
                        border: isMe ? 'none' : '1px solid var(--border-color)',
                        borderBottomRightRadius: isMe ? '2px' : '14px',
                        borderBottomLeftRadius: !isMe ? '2px' : '14px'
                      }}
                    >
                      {m.message}
                    </div>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-light)', marginTop: '2px', padding: '0 4px' }}>
                      {formatTimeAgo(m.createdAt)}
                    </span>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Box */}
          <form
            onSubmit={handleSend}
            style={{
              padding: '12px 14px',
              borderTop: '1px solid var(--border-color)',
              background: '#ffffff',
              display: 'flex',
              gap: '8px',
              alignItems: 'center'
            }}
          >
            <input
              type="text"
              placeholder="Ask a question or inquire..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              style={{
                flex: 1,
                padding: '10px 14px',
                border: '1px solid var(--border-color)',
                borderRadius: '9999px',
                fontSize: '0.88rem',
                outline: 'none',
                backgroundColor: '#f8fafc'
              }}
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                background: inputText.trim() ? 'var(--accent)' : '#cbd5e1',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: inputText.trim() ? 'pointer' : 'default',
                transition: 'background 0.2s'
              }}
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}

      {/* Floating Launcher Trigger */}
      <button
        className="chat-trigger-btn"
        onClick={() => setIsOpen(!isOpen)}
        title="Live Support Chat"
        aria-label="Open support chat"
      >
        {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
      </button>
    </div>
  );
};

export default ChatWidget;

