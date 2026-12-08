import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Bot, Building, RotateCcw, Sparkles, MapPin } from 'lucide-react';
import { useChat } from '../hooks/useChat';
import { formatINR, formatTimeAgo } from '../utils/formatters';
import { LUXURY_EASE, SPRING_SNAPPY } from './MotionPrimitives';

const DEFAULT_QUICK_REPLIES = [
  'Show Featured Properties',
  'Properties in Mumbai',
  'Show Luxury Villas',
  'Calculate Home Loan EMI'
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

const ChatWidget = ({ propertyContext = null }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const { messages, isTyping, sendMessage, clearChat } = useChat();
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || isTyping) return;
    const text = inputText;
    setInputText('');
    await sendMessage(text, propertyContext ? propertyContext._id : null);
  };

  const handleQuickReply = async (reply) => {
    if (isTyping) return;
    await sendMessage(reply, propertyContext ? propertyContext._id : null);
  };

  const lastBotMsg = [...messages].reverse().find((m) => m.senderType === 'bot');
  const activeQuickReplies =
    messages.length === 0
      ? propertyContext
        ? ['Tell me about this property', 'Calculate EMI for this', 'Schedule a Site Visit', 'Show similar properties']
        : DEFAULT_QUICK_REPLIES
      : lastBotMsg?.quickReplies?.length > 0
        ? lastBotMsg.quickReplies
        : [];

  return (
    <div className="floating-chat-container">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.92 }}
            transition={SPRING_SNAPPY}
            style={{ transformOrigin: 'bottom right' }}
            className="chat-widget-box"
          >
            {/* Header */}
            <div
              style={{
                padding: '14px 18px',
                background: 'linear-gradient(135deg, #0f172a, #1e293b)',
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
                  <Bot size={20} />
                </div>
                <div>
                  <div style={{ fontWeight: '700', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    Maya AI Chatbot <Sparkles size={13} color="#fbbf24" />
                  </div>
                  <div style={{ fontSize: '0.73rem', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }} />
                    Instant property & EMI answers
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                {messages.length > 0 && (
                  <motion.button
                    whileHover={{ rotate: -90 }}
                    type="button"
                    onClick={clearChat}
                    title="Reset conversation"
                    style={{ background: 'transparent', color: '#cbd5e1', padding: '4px' }}
                  >
                    <RotateCcw size={15} />
                  </motion.button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  style={{ background: 'transparent', color: '#cbd5e1', padding: '4px' }}
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Property Context Pill */}
            {propertyContext && (
              <div
                style={{
                  padding: '8px 16px',
                  background: 'var(--badge-gold-bg)',
                  borderBottom: '1px solid var(--badge-gold-border)',
                  fontSize: '0.76rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: 'var(--badge-gold-text)'
                }}
              >
                <Building size={14} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  Viewing: <strong>{propertyContext.title}</strong>
                </span>
              </div>
            )}

            {/* Message List */}
            <div
              style={{
                flex: 1,
                padding: '14px',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                background: 'var(--bg-main)'
              }}
            >
              {messages.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                  style={{ textAlign: 'center', margin: 'auto 8px', color: 'var(--text-muted)', fontSize: '0.85rem' }}
                >
                  <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <Bot size={38} style={{ color: 'var(--accent)', margin: '0 auto 10px', display: 'block' }} />
                  </motion.div>
                  <strong style={{ color: 'var(--text-heading)' }}>Hi! I'm Maya AI Assistant</strong>
                  <p style={{ marginTop: '6px', fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                    Ask me to search properties by city or budget, estimate home loan EMIs, or help book a site visit.
                  </p>
                </motion.div>
              ) : (
                messages.map((m) => {
                  const isUser = m.senderType === 'user';
                  return (
                    <motion.div
                      key={m._id}
                      initial={{ opacity: 0, y: 10, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.24, ease: LUXURY_EASE }}
                      style={{
                        alignSelf: isUser ? 'flex-end' : 'flex-start',
                        maxWidth: '88%',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: isUser ? 'flex-end' : 'flex-start'
                      }}
                    >
                      <span style={{ fontSize: '0.68rem', color: 'var(--text-light)', marginBottom: '2px', padding: '0 4px' }}>
                        {isUser ? 'You' : 'Maya AI'}
                      </span>
                      <div
                        style={{
                          padding: '10px 14px',
                          borderRadius: '14px',
                          fontSize: '0.84rem',
                          lineHeight: '1.45',
                          background: isUser ? 'linear-gradient(135deg, #d97706, #b45309)' : 'var(--bg-card)',
                          color: isUser ? '#ffffff' : 'var(--text-main)',
                          boxShadow: 'var(--shadow-sm)',
                          border: isUser ? 'none' : '1px solid var(--border-color)',
                          borderBottomRightRadius: isUser ? '2px' : '14px',
                          borderBottomLeftRadius: !isUser ? '2px' : '14px'
                        }}
                      >
                        {renderFormattedText(m.message)}

                        {m.recommendations && m.recommendations.length > 0 && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                            {m.recommendations.map((prop) => (
                              <motion.div key={prop._id} whileHover={{ x: 3 }} transition={{ duration: 0.15 }}>
                                <Link
                                  to={`/properties/${prop._id}`}
                                  onClick={() => setIsOpen(false)}
                                  style={{
                                    display: 'flex',
                                    gap: '10px',
                                    padding: '8px',
                                    borderRadius: '8px',
                                    background: 'var(--bg-subtle)',
                                    border: '1px solid var(--border-color)',
                                    alignItems: 'center'
                                  }}
                                >
                                  <img
                                    src={prop.image}
                                    alt={prop.title}
                                    style={{ width: '54px', height: '54px', borderRadius: '6px', objectFit: 'cover', flexShrink: 0 }}
                                  />
                                  <div style={{ minWidth: 0, flex: 1 }}>
                                    <div style={{ fontWeight: '700', fontSize: '0.78rem', color: 'var(--text-heading)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                      {prop.title}
                                    </div>
                                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                                      <MapPin size={11} /> {prop.city} • {prop.propertyType}
                                    </div>
                                    <div style={{ fontWeight: '800', fontSize: '0.78rem', color: 'var(--accent)', marginTop: '2px' }}>
                                      {formatINR(prop.price)}
                                    </div>
                                  </div>
                                </Link>
                              </motion.div>
                            ))}
                          </div>
                        )}
                      </div>
                      <span style={{ fontSize: '0.65rem', color: 'var(--text-light)', marginTop: '2px', padding: '0 4px' }}>
                        {formatTimeAgo(m.createdAt)}
                      </span>
                    </motion.div>
                  );
                })
              )}

              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{ alignSelf: 'flex-start', padding: '10px 14px', borderRadius: '14px', background: 'var(--bg-card)', border: '1px solid var(--border-color)', fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <span>Maya AI</span>
                  <span className="typing-dots">
                    <span /><span /><span />
                  </span>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Replies */}
            {activeQuickReplies.length > 0 && (
              <div style={{ padding: '8px 12px', background: 'var(--bg-card)', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {activeQuickReplies.map((qr) => (
                  <motion.button
                    key={qr}
                    type="button"
                    whileHover={{ scale: 1.04, y: -1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleQuickReply(qr)}
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: '600',
                      padding: '4px 10px',
                      borderRadius: '9999px',
                      background: 'var(--badge-gold-bg)',
                      color: 'var(--badge-gold-text)',
                      border: '1px solid var(--badge-gold-border)'
                    }}
                  >
                    {qr}
                  </motion.button>
                ))}
              </div>
            )}

            {/* Input Box */}
            <form
              onSubmit={handleSend}
              style={{
                padding: '10px 14px',
                borderTop: '1px solid var(--border-color)',
                background: 'var(--bg-card)',
                display: 'flex',
                gap: '8px',
                alignItems: 'center'
              }}
            >
              <input
                type="text"
                placeholder="Ask Maya AI (e.g. Villas in Bengaluru)..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                style={{
                  flex: 1,
                  padding: '9px 14px',
                  border: '1px solid var(--border-color)',
                  borderRadius: '9999px',
                  fontSize: '0.85rem',
                  outline: 'none',
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--text-main)'
                }}
              />
              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                type="submit"
                disabled={!inputText.trim() || isTyping}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: inputText.trim() && !isTyping ? 'var(--accent)' : 'var(--border-strong)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Send size={15} />
              </motion.button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Launcher Trigger */}
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        className="chat-trigger-btn"
        onClick={() => setIsOpen(!isOpen)}
        title="Maya AI Chatbot"
        aria-label="Open Maya AI Chatbot"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.span key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
              <X size={24} />
            </motion.span>
          ) : (
            <motion.span key="bot" initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.7, opacity: 0 }} transition={{ duration: 0.15 }}>
              <Bot size={26} />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
};

export default ChatWidget;
