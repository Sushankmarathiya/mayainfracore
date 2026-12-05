import { useState, useEffect, useCallback, useMemo } from 'react';
import api from '../services/api';
import { useAuth } from './useAuth';

export const useChat = () => {
  const { user, admin } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState(null);

  const conversationId = useMemo(() => {
    if (user && (user.id || user._id)) {
      return `bot_${(user.id || user._id).toString()}`;
    }
    if (admin && (admin.id || admin._id)) {
      return `bot_admin_${(admin.id || admin._id).toString()}`;
    }
    let guestId = localStorage.getItem('maya_bot_guest_id');
    if (!guestId) {
      guestId = 'bot_guest_' + Math.random().toString(36).substring(2, 10);
      localStorage.setItem('maya_bot_guest_id', guestId);
    }
    return guestId;
  }, [user, admin]);

  const fetchMessages = useCallback(async () => {
    if (!conversationId) return;
    try {
      setLoading(true);
      const res = await api.get(`/chat/messages/${conversationId}`);
      if (res.data.success) {
        setMessages(res.data.data);
      }
    } catch (err) {
      setError(err?.message || 'Failed to load chat history');
    } finally {
      setLoading(false);
    }
  }, [conversationId]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const sendMessage = async (text, propertyId = null) => {
    if (!text || !text.trim()) return null;

    const cleanText = text.trim();
    const senderName = admin ? admin.name : user ? user.name || user.phone : 'Guest Visitor';
    const tempId = `temp_${Date.now()}`;

    // Optimistically display user's message immediately
    const optimisticMsg = {
      _id: tempId,
      conversationId,
      senderType: 'user',
      senderName,
      message: cleanText,
      createdAt: new Date().toISOString()
    };

    setMessages((prev) => [...prev, optimisticMsg]);
    setIsTyping(true);
    setError(null);

    try {
      const res = await api.post('/chat/bot', {
        conversationId,
        message: cleanText,
        propertyId
      });

      if (res.data.success) {
        const { userMessage, botMessage } = res.data.data;
        setMessages((prev) => [
          ...prev.filter((m) => m._id !== tempId),
          userMessage,
          botMessage
        ]);
        return botMessage;
      }
      return null;
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Chatbot error');
      return null;
    } finally {
      setIsTyping(false);
    }
  };

  const clearChat = async () => {
    try {
      await api.delete(`/chat/messages/${conversationId}`);
      setMessages([]);
    } catch (err) {
      console.error('Failed to clear chat:', err);
    }
  };

  return {
    conversationId,
    messages,
    loading,
    isTyping,
    error,
    sendMessage,
    clearChat,
    refetch: fetchMessages
  };
};

export default useChat;
