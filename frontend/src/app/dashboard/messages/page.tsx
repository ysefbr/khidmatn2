'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import api from '@/lib/axios';
import { io, Socket } from 'socket.io-client';

interface Message {
  id: string;
  content: string;
  senderId: string;
  read: boolean;
  createdAt: string;
  sender: { firstName: string; lastName: string };
}

interface Conversation {
  id: string;
  title: string;
  status: string;
  lastMessage?: string;
  unreadCount: number;
  otherParty: { firstName: string; lastName: string };
  messages: Message[];
}

export default function MessagesPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const response = await api.get('/jobs');
        const jobs = response.data.jobs || [];
        const convos: Conversation[] = jobs.map((job: any) => ({
          id: job.id,
          title: job.title,
          status: job.status,
          lastMessage: '',
          unreadCount: 0,
          otherParty: job.worker?.user || job.customer || { firstName: 'Unknown', lastName: '' },
          messages: [],
        }));
        setConversations(convos);
      } catch (err) {
        console.error('Failed to fetch conversations', err);
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();
  }, []);

  useEffect(() => {
    if (!user) return;

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
    const baseUrl = apiUrl.replace('/api', '');

    const socket = io(`${baseUrl}/chat`, {
      query: { userId: user.id },
      transports: ['websocket'],
    });

    socketRef.current = socket;

    socket.on('newMessage', (message: Message) => {
      setMessages((prev) => [...prev, message]);
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const selectConversation = async (convo: Conversation) => {
    setActiveConversation(convo);
    try {
      const response = await api.get(`/messages/${convo.id}`);
      setMessages(response.data || []);
      socketRef.current?.emit('joinJob', { jobId: convo.id });
    } catch (err) {
      console.error('Failed to load messages', err);
      setMessages([]);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !activeConversation || !user) return;

    socketRef.current?.emit('sendMessage', {
      jobId: activeConversation.id,
      senderId: user.id,
      content: newMessage,
    });

    setNewMessage('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex h-[calc(100vh-130px)] rounded-2xl overflow-hidden border border-gray-200 bg-white shadow-sm">
      {/* Sidebar */}
      <div className="w-80 border-r border-gray-100 flex flex-col bg-gray-50">
        <div className="p-5 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Messages</h2>
          <p className="text-xs text-gray-500 mt-1">{conversations.length} conversations</p>
        </div>
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="p-6 text-center text-gray-400 animate-pulse text-sm">Loading...</div>
          ) : conversations.length === 0 ? (
            <div className="p-6 text-center">
              <div className="text-4xl mb-3">💬</div>
              <p className="text-sm text-gray-500">No conversations yet</p>
              <p className="text-xs text-gray-400 mt-1">Messages will appear when you have active jobs</p>
            </div>
          ) : (
            conversations.map((convo) => (
              <div
                key={convo.id}
                onClick={() => selectConversation(convo)}
                className={`p-4 border-b border-gray-50 cursor-pointer transition-all hover:bg-white ${
                  activeConversation?.id === convo.id ? 'bg-white border-l-4 border-l-blue-600' : ''
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {convo.otherParty.firstName[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-gray-900 truncate">
                        {convo.otherParty.firstName} {convo.otherParty.lastName}
                      </h3>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        convo.status === 'COMPLETED' ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'
                      }`}>
                        {convo.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 truncate mt-0.5">{convo.title}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {activeConversation ? (
          <>
            <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-white">
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold">
                  {activeConversation.otherParty.firstName[0]}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">
                    {activeConversation.otherParty.firstName} {activeConversation.otherParty.lastName}
                  </h3>
                  <p className="text-xs text-gray-400">{activeConversation.title}</p>
                </div>
              </div>
              <span className="bg-green-100 text-green-700 text-xs px-3 py-1 rounded-full font-bold">● Online</span>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
              {messages.length === 0 ? (
                <div className="text-center py-20">
                  <div className="text-5xl mb-4">👋</div>
                  <p className="text-gray-500 font-bold">Start the conversation</p>
                  <p className="text-xs text-gray-400 mt-1">Send a message to get started</p>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.senderId === user?.id ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[70%] px-5 py-3 rounded-2xl shadow-sm ${
                        msg.senderId === user?.id
                          ? 'bg-blue-600 text-white rounded-br-md'
                          : 'bg-white text-gray-900 border border-gray-100 rounded-bl-md'
                      }`}
                    >
                      <p className="text-sm leading-relaxed">{msg.content}</p>
                      <p className={`text-[10px] mt-1.5 ${
                        msg.senderId === user?.id ? 'text-blue-200' : 'text-gray-400'
                      }`}>
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 border-t border-gray-100 bg-white">
              <div className="flex items-center space-x-3">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Type your message..."
                  className="flex-1 px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm transition-all"
                />
                <button
                  onClick={sendMessage}
                  disabled={!newMessage.trim()}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl font-bold text-sm shadow-lg shadow-blue-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
                >
                  Send
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <div className="text-6xl mb-6">💬</div>
              <h3 className="text-xl font-bold text-gray-900">Select a conversation</h3>
              <p className="text-sm text-gray-400 mt-2 max-w-xs">
                Choose a job conversation from the sidebar to start messaging
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
