import { Socket, Server } from 'socket.io';
import Message from '../models/Message';
import User from '../models/User';

interface TypingData {
  room: string;
  isTyping: boolean;
}

interface MessageData {
  content: string;
  room: string;
  messageType?: 'text' | 'image' | 'file' | 'emoji';
  replyTo?: string;
}

export const handleSocketConnection = (socket: Socket, io: Server) => {
  const userId = socket.data.userId;

  // Join user to their rooms
  socket.join('general'); // Default room
  
  // Update user online status
  User.findByIdAndUpdate(userId, { 
    isOnline: true 
  }).catch(console.error);

  // Broadcast user online status
  socket.broadcast.emit('userOnline', { userId });

  // Handle joining rooms
  socket.on('joinRoom', (room: string) => {
    socket.join(room);
    socket.emit('joinedRoom', { room });
  });

  // Handle leaving rooms
  socket.on('leaveRoom', (room: string) => {
    socket.leave(room);
    socket.emit('leftRoom', { room });
  });

  // Handle sending messages
  socket.on('sendMessage', async (data: MessageData) => {
    try {
      const message = new Message({
        content: data.content,
        sender: userId,
        room: data.room || 'general',
        messageType: data.messageType || 'text',
        replyTo: data.replyTo || null
      });

      await message.save();
      
      // Populate sender information
      await message.populate('sender', 'username avatar');
      if (message.replyTo) {
        await message.populate('replyTo');
      }

      // Emit message to all users in the room
      io.to(data.room || 'general').emit('newMessage', message);
    } catch (error) {
      console.error('Send message error:', error);
      socket.emit('messageError', { 
        error: 'Failed to send message' 
      });
    }
  });

  // Handle typing indicators
  socket.on('typing', (data: TypingData) => {
    socket.to(data.room).emit('userTyping', {
      userId,
      isTyping: data.isTyping
    });
  });

  // Handle message reactions
  socket.on('addReaction', async ({ messageId, emoji }) => {
    try {
      const message = await Message.findById(messageId);
      if (!message) return;

      const existingReaction = message.reactions.find(r => r.emoji === emoji);
      
      if (existingReaction) {
        const userIndex = existingReaction.users.indexOf(userId);
        if (userIndex > -1) {
          existingReaction.users.splice(userIndex, 1);
          if (existingReaction.users.length === 0) {
            message.reactions = message.reactions.filter(r => r.emoji !== emoji);
          }
        } else {
          existingReaction.users.push(userId);
        }
      } else {
        message.reactions.push({
          emoji,
          users: [userId]
        });
      }

      await message.save();
      await message.populate('sender', 'username avatar');

      // Emit reaction update to room
      io.to(message.room).emit('reactionUpdate', {
        messageId,
        reactions: message.reactions
      });
    } catch (error) {
      console.error('Add reaction error:', error);
    }
  });

  // Handle message editing
  socket.on('editMessage', async ({ messageId, newContent }) => {
    try {
      const message = await Message.findOne({
        _id: messageId,
        sender: userId
      });

      if (!message) {
        socket.emit('messageError', { 
          error: 'Message not found or unauthorized' 
        });
        return;
      }

      message.content = newContent;
      message.editedAt = new Date();
      await message.save();
      await message.populate('sender', 'username avatar');

      io.to(message.room).emit('messageEdited', message);
    } catch (error) {
      console.error('Edit message error:', error);
    }
  });

  // Handle message deletion
  socket.on('deleteMessage', async ({ messageId }) => {
    try {
      const message = await Message.findOne({
        _id: messageId,
        sender: userId
      });

      if (!message) {
        socket.emit('messageError', { 
          error: 'Message not found or unauthorized' 
        });
        return;
      }

      message.deletedAt = new Date();
      await message.save();

      io.to(message.room).emit('messageDeleted', { messageId });
    } catch (error) {
      console.error('Delete message error:', error);
    }
  });

  // Handle disconnect
  socket.on('disconnect', async () => {
    try {
      await User.findByIdAndUpdate(userId, {
        isOnline: false,
        lastSeen: new Date()
      });

      // Broadcast user offline status
      socket.broadcast.emit('userOffline', { userId });
      
      console.log(`User ${userId} disconnected`);
    } catch (error) {
      console.error('Disconnect error:', error);
    }
  });
};
