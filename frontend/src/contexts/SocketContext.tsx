import React, { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthContext.tsx';

interface Message {
  _id: string;
  content: string;
  sender: {
    _id: string;
    username: string;
    avatar?: string;
  };
  room: string;
  messageType: 'text' | 'image' | 'file' | 'emoji';
  reactions: {
    emoji: string;
    users: string[];
  }[];
  replyTo?: Message;
  editedAt?: Date;
  createdAt: Date;
}

interface TypingUser {
  userId: string;
  username: string;
}

interface SocketContextType {
  socket: Socket | null;
  messages: Message[];
  onlineUsers: string[];
  typingUsers: TypingUser[];
  sendMessage: (content: string, room?: string, messageType?: string, replyTo?: string) => void;
  addReaction: (messageId: string, emoji: string) => void;
  setTyping: (isTyping: boolean, room?: string) => void;
  joinRoom: (room: string) => void;
  leaveRoom: (room: string) => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const useSocket = (): SocketContextType => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

interface SocketProviderProps {
  children: ReactNode;
}

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001';

export const SocketProvider: React.FC<SocketProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);

  useEffect(() => {
    if (user) {
      const token = localStorage.getItem('token');
      if (!token) return;

      // Check if it's demo mode
      if (token === 'demo-token-123') {
        console.log('Demo mode - not connecting to real socket');
        // Set some demo data
        setOnlineUsers(['demo-user-123', 'demo-user-456']);
        
        // Add some demo messages
        const demoMessages: Message[] = [
          {
            _id: 'demo-msg-1',
            content: 'Welcome to Zenovo Chat! 🎉',
            sender: {
              _id: 'system',
              username: 'System',
              avatar: undefined
            },
            room: 'general',
            messageType: 'text',
            reactions: [],
            createdAt: new Date()
          },
          {
            _id: 'demo-msg-2',
            content: 'This is demo mode - try sending a message!',
            sender: {
              _id: 'demo-bot',
              username: 'Demo Bot',
              avatar: undefined
            },
            room: 'general',
            messageType: 'text',
            reactions: [{
              emoji: '👋',
              users: ['demo-user-456']
            }],
            createdAt: new Date()
          }
        ];
        setMessages(demoMessages);
        return;
      }

      const newSocket = io(SOCKET_URL, {
        auth: {
          token
        }
      });

      newSocket.on('connect', () => {
        console.log('Connected to server');
        setSocket(newSocket);
      });

      newSocket.on('newMessage', (message: Message) => {
        setMessages(prev => [...prev, message]);
      });

      newSocket.on('userOnline', ({ userId }) => {
        setOnlineUsers(prev => [...new Set([...prev, userId])]);
      });

      newSocket.on('userOffline', ({ userId }) => {
        setOnlineUsers(prev => prev.filter(id => id !== userId));
      });

      newSocket.on('userTyping', ({ userId, isTyping }) => {
        if (isTyping) {
          setTypingUsers(prev => {
            const existing = prev.find(u => u.userId === userId);
            if (!existing) {
              return [...prev, { userId, username: 'User' }]; // You might want to fetch username
            }
            return prev;
          });
        } else {
          setTypingUsers(prev => prev.filter(u => u.userId !== userId));
        }
      });

      newSocket.on('reactionUpdate', ({ messageId, reactions }) => {
        setMessages(prev => prev.map(msg => 
          msg._id === messageId ? { ...msg, reactions } : msg
        ));
      });

      newSocket.on('messageEdited', (editedMessage: Message) => {
        setMessages(prev => prev.map(msg => 
          msg._id === editedMessage._id ? editedMessage : msg
        ));
      });

      newSocket.on('messageDeleted', ({ messageId }) => {
        setMessages(prev => prev.filter(msg => msg._id !== messageId));
      });

      newSocket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
      });

      return () => {
        newSocket.close();
        setSocket(null);
      };
    }
  }, [user]);

  const sendMessage = (
    content: string, 
    room: string = 'general', 
    messageType: string = 'text',
    replyTo?: string
  ) => {
    const token = localStorage.getItem('token');
    
    // Handle demo mode
    if (token === 'demo-token-123') {
      const newMessage: Message = {
        _id: `demo-msg-${Date.now()}`,
        content,
        sender: {
          _id: user?.id || 'demo-user-123',
          username: user?.username || 'TestUser',
          avatar: user?.avatar
        },
        room,
        messageType: messageType as 'text' | 'image' | 'file' | 'emoji',
        reactions: [],
        replyTo: replyTo ? messages.find(m => m._id === replyTo) : undefined,
        createdAt: new Date()
      };
      
      setMessages(prev => [...prev, newMessage]);
      
      // Simulate a bot response after a delay
      setTimeout(() => {
        const botResponse: Message = {
          _id: `demo-bot-${Date.now()}`,
          content: `Echo: "${content}" - This is demo mode! 🤖`,
          sender: {
            _id: 'demo-bot',
            username: 'Demo Bot',
            avatar: undefined
          },
          room,
          messageType: 'text',
          reactions: [],
          createdAt: new Date()
        };
        setMessages(prev => [...prev, botResponse]);
      }, 1000);
      
      return;
    }
    
    if (socket) {
      socket.emit('sendMessage', {
        content,
        room,
        messageType,
        replyTo
      });
    }
  };

  const addReaction = (messageId: string, emoji: string) => {
    const token = localStorage.getItem('token');
    
    // Handle demo mode
    if (token === 'demo-token-123') {
      setMessages(prev => prev.map(msg => {
        if (msg._id === messageId) {
          const existingReaction = msg.reactions.find(r => r.emoji === emoji);
          if (existingReaction) {
            const userIndex = existingReaction.users.indexOf(user?.id || 'demo-user-123');
            if (userIndex > -1) {
              existingReaction.users.splice(userIndex, 1);
              if (existingReaction.users.length === 0) {
                msg.reactions = msg.reactions.filter(r => r.emoji !== emoji);
              }
            } else {
              existingReaction.users.push(user?.id || 'demo-user-123');
            }
          } else {
            msg.reactions.push({
              emoji,
              users: [user?.id || 'demo-user-123']
            });
          }
        }
        return msg;
      }));
      return;
    }
    
    if (socket) {
      socket.emit('addReaction', { messageId, emoji });
    }
  };

  const setTyping = (isTyping: boolean, room: string = 'general') => {
    const token = localStorage.getItem('token');
    
    // Handle demo mode - just ignore typing indicators for now
    if (token === 'demo-token-123') {
      return;
    }
    
    if (socket) {
      socket.emit('typing', { room, isTyping });
    }
  };

  const joinRoom = (room: string) => {
    const token = localStorage.getItem('token');
    
    // Handle demo mode - filter messages by room
    if (token === 'demo-token-123') {
      console.log(`Demo mode: Joined room ${room}`);
      return;
    }
    
    if (socket) {
      socket.emit('joinRoom', room);
    }
  };

  const leaveRoom = (room: string) => {
    const token = localStorage.getItem('token');
    
    // Handle demo mode
    if (token === 'demo-token-123') {
      console.log(`Demo mode: Left room ${room}`);
      return;
    }
    
    if (socket) {
      socket.emit('leaveRoom', room);
    }
  };

  const value: SocketContextType = {
    socket,
    messages,
    onlineUsers,
    typingUsers,
    sendMessage,
    addReaction,
    setTyping,
    joinRoom,
    leaveRoom
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};
