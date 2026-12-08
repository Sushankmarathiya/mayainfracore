import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Send, Bot, RotateCcw, Sparkles, MapPin } from 'lucide-react';
import { useChat } from '../hooks/useChat';
import { useAuth } from '../hooks/useAuth';
import { formatINR, formatTimeAgo } from '../utils/formatters';
import { LUXURY_EASE } from '../components/MotionPrimitives';

const STARTER_PROMPTS = [
  'Show Featured Properties',
  '3 BHK Apartments in Mumbai',
  'Show Luxury Villas',
  'Properties under ₹2 Cr',
  'Calculate Home Loan EMI for ₹1.5 Cr',
  'How to schedule a site visit?'
];

const renderFormattedText = (text = '') => {
  return text.split('\n').map((line, idx) => {
    const parts = line.split(/(\*\*.*?\*\*)/g);
    return (
      <div key={idx} style={{ marginBottom: idx < text.split('\n').length - 1 ? '4px' : 0 }}>
        {parts.map((part, pIdx) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={pIdx}>{part.slice(2, -2)}</strong>
          ) : (
            <span key={pIdx}>{part}</span>
          )
        )}
      </div>
    );
  });
};

const ChatPage = () => {
  const [inputText, setInputText] = useState('');
  const { messages, loading, isTyping, sendMessage, clearChat } = useChat();
  const { user, admin } = useAuth();
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || isTyping) return;
    const text = inputText;
    setInputText('');
    await sendMessage(text);
  };

  const handleQuickPrompt = async (prompt) => {
    if (isTyping) return;
    await sendMessage(prompt);
  };

  const lastBotMsg = [...messages].reverse().find((m) => m.senderType === 'bot');
  const activeQuickReplies =
    messages.length === 0
      ? STARTER_PROMPTS
      : lastBotMsg?.quickReplies?.length > 0
        ? lastBotMsg.quickReplies
        : [];

  return (
    <div style={{ maxWidth: '960px', margin: '40px auto 80px', padding: '0 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', color: 'var(--text-heading)' }}>Maya AI Property Chatbot</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Instant automated assistance to discover properties by city or budget, compute EMIs, and book site visits.
          </p>
        </div>
        {messages.length > 0 && (
          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }} type="button" className="btn btn-outline btn-sm" onClick={clearChat}>
            <RotateCcw size={15} /> New Conversation
          </motion.button>
        )}
      </div>

      <div
        style={{
          background: 'var(--bg-card)',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-lg)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          height: '650px'
        }}
      >
        {/* Chatbot Header */}
        <div
          style={{
            padding: '18px 24px',
            background: 'linear-gradient(135deg, #0f172a, #1e293b)',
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
              <Bot size={26} />
            </div>
            <div>
              <div style={{ fontWeight: '700', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                Maya AI Real Estate Assistant <Sparkles size={15} color="#fbbf24" />
              </div>
              <div style={{ fontSize: '0.8rem', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }} />
                24/7 Automated Property & EMI Concierge
              </div>
            </div>
          </div>
          <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>
            {admin ? `Admin: ${admin.name}` : user ? `User: ${user.name || user.phone}` : 'Guest Visitor'}
          </div>
        </div>

        {/* Message Thread */}
        <div
          style={{
            flex: 1,
            padding: '24px',
            overflowY: 'auto',
            background: 'var(--bg-main)',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}
        >
          {loading ? (
            <div style={{ textAlign: 'center', margin: 'auto', color: 'var(--text-muted)' }}>
              Loading chatbot session...
            </div>
          ) : messages.length === 0 ? (
            <div style={{ textAlign: 'center', margin: 'auto', color: 'var(--text-muted)' }}>
              <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}>
                <Bot size={52} style={{ color: 'var(--accent)', margin: '0 auto 12px' }} />
              </motion.div>
              <h3 style={{ color: 'var(--text-heading)' }}>Welcome to Maya AI Assistant</h3>
              <p style={{ maxWidth: '460px', margin: '8px auto', fontSize: '0.92rem' }}>
                Ask a question below or pick a quick prompt to get instant property matches, RERA info, or EMI estimates.
              </p>
            </div>
          ) : (
            messages.map((m) => {
              const isUser = m.senderType === 'user';

              return (
                <motion.div
                  key={m._id}
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.25, ease: LUXURY_EASE }}
                  style={{
                    alignSelf: isUser ? 'flex-end' : 'flex-start',
                    maxWidth: '78%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: isUser ? 'flex-end' : 'flex-start'
                  }}
                >
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-light)', marginBottom: '3px' }}>
                    {isUser ? 'You' : '🤖 Maya AI Assistant'}
                  </span>
                  <div
                    style={{
                      padding: '12px 18px',
                      borderRadius: '16px',
                      fontSize: '0.92rem',
                      lineHeight: '1.5',
                      background: isUser ? 'linear-gradient(135deg, #d97706, #b45309)' : 'var(--bg-card)',
                      color: isUser ? '#ffffff' : 'var(--text-main)',
                      border: isUser ? 'none' : '1px solid var(--border-color)',
                      boxShadow: 'var(--shadow-sm)'
                    }}
                  >
                    {renderFormattedText(m.message)}

                    {m.recommendations && m.recommendations.length > 0 && (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px', marginTop: '12px' }}>
                        {m.recommendations.map((prop) => (
                          <motion.div key={prop._id} whileHover={{ y: -2 }}>
                            <Link
                              to={`/properties/${prop._id}`}
                              style={{
                                display: 'flex',
                                gap: '10px',
                                padding: '10px',
                                borderRadius: '10px',
                                background: 'var(--bg-subtle)',
                                border: '1px solid var(--border-color)',
                                alignItems: 'center'
                              }}
                            >
                              <img
                                src={prop.image}
                                alt={prop.title}
                                style={{ width: '64px', height: '64px', borderRadius: '8px', objectFit: 'cover', flexShrink: 0 }}
                              />
                              <div style={{ minWidth: 0, flex: 1 }}>
                                <div style={{ fontWeight: '700', fontSize: '0.84rem', color: 'var(--text-heading)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                  {prop.title}
                                </div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                  <MapPin size={12} /> {prop.city} • {prop.bedrooms ? `${prop.bedrooms} BHK` : prop.propertyType}
                                </div>
                                <div style={{ fontWeight: '800', fontSize: '0.86rem', color: 'var(--accent)', marginTop: '3px' }}>
                                  {formatINR(prop.price)}
                                </div>
                              </div>
                            </Link>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-light)', marginTop: '3px' }}>
                    {formatTimeAgo(m.createdAt)}
                  </span>
                </motion.div>
              );
            })
          )}

          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ alignSelf: 'flex-start', padding: '12px 16px', borderRadius: '14px', background: 'var(--bg-card)', border: '1px solid var(--border-color)', fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '10px' }}
            >
              <span>Maya AI is searching listings</span>
              <span className="typing-dots">
                <span /><span /><span />
              </span>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Reply Chips */}
        {activeQuickReplies.length > 0 && (
          <div style={{ padding: '10px 20px', background: 'var(--bg-card)', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {activeQuickReplies.map((prompt) => (
              <motion.button
                key={prompt}
                type="button"
                whileHover={{ scale: 1.04, y: -1 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => handleQuickPrompt(prompt)}
                style={{
                  fontSize: '0.78rem',
                  fontWeight: '600',
                  padding: '6px 12px',
                  borderRadius: '9999px',
                  background: 'var(--badge-gold-bg)',
                  color: 'var(--badge-gold-text)',
                  border: '1px solid var(--badge-gold-border)'
                }}
              >
                {prompt}
              </motion.button>
            ))}
          </div>
        )}

        {/* Input Bar */}
        <form
          onSubmit={handleSend}
          style={{
            padding: '16px 20px',
            borderTop: '1px solid var(--border-color)',
            background: 'var(--bg-card)',
            display: 'flex',
            gap: '12px'
          }}
        >
          <input
            type="text"
            className="form-input"
            style={{ flex: 1, padding: '12px 16px' }}
            placeholder="Ask Maya AI anything about properties, pricing, cities, or EMIs..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isTyping}
            className="btn btn-accent"
            style={{ padding: '0 24px' }}
          >
            <Send size={18} /> Ask AI
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatPage;
