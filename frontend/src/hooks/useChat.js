import { useState, useEffect, useCallback, useRef } from 'react';
import api from '../services/api';
import { getSocket } from '../services/socket';
import { useAuth } from './useAuth';

export const useChat = (customConversationId = null) => {
  const { user, admin } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Derive conversation ID: if custom provided use it, otherwise user id, or persistent session ID
  const conversationIdRef = useRef('');
  if (customConversationId) {
    conversationIdRef.current = customConversationId;
  } else if (user && (user.id || user._id)) {
    conversationIdRef.current = (user.id || user._id).toString();
  } else {
    let guestId = localStorage.getItem('maya_chat_guest_id');
    if (!guestId) {
      guestId = 'guest_' + Math.random().toString(36).substring(2, 10);
      localStorage.setItem('maya_chat_guest_id', guestId);
    }
    conversationIdRef.current = guestId;
  }

  const conversationId = conversationIdRef.current;

  // Fetch initial messages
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

    const socket = getSocket();
    socket.emit('join_conversation', conversationId);

    const handleNewMessage = (msg) => {
      if (msg.conversationId === conversationId) {
        setMessages((prev) => {
          // Avoid duplicate messages
          if (prev.some((m) => m._id === msg._id)) return prev;
          return [...prev, msg];
        });
      }
    };

    socket.on('new_message', handleNewMessage);

    return () => {
      socket.off('new_message', handleNewMessage);
    };
  }, [conversationId, fetchMessages]);

  const sendMessage = async (text, propertyId = null) => {
    if (!text || !text.trim()) return null;

    const senderName = admin ? admin.name : user ? user.name : 'Guest Visitor';
    const senderType = admin ? 'admin' : 'user';

    try {
      const res = await api.post('/chat/messages', {
        conversationId,
        message: text.trim(),
        senderName,
        senderType,
        propertyId
      });

      if (res.data.success) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === res.data.data._id)) return prev;
          return [...prev, res.data.data];
        });
      }
      return res.data.data;
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
      return null;
    }
  };

  return {
    conversationId,
    messages,
    loading,
    error,
    sendMessage,
    refetch: fetchMessages
  };
};

export default useChat;

