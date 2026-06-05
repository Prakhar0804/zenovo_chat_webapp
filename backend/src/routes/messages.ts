import Message from '../models/Message';
import User from '../models/User';
import { authenticate } from '../middleware/auth';
import express from 'express';

const router = express.Router();

// Get messages for a room
router.get('/:room', authenticate, async (req, res) => {
  try {
    const { room } = req.params;
    const { page = 1, limit = 50 } = req.query;

    const messages = await Message.find({ 
      room,
      deletedAt: null 
    })
      .populate('sender', 'username avatar')
      .populate('replyTo')
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    res.json({
      messages: messages.reverse(),
      hasMore: messages.length === Number(limit)
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Add reaction to message
router.post('/:messageId/react', authenticate, async (req, res) => {
  try {
    const { messageId } = req.params;
    const { emoji } = req.body;
    const userId = req.userId;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    // Find existing reaction with this emoji
    const existingReaction = message.reactions.find(r => r.emoji === emoji);

    if (existingReaction) {
      // Check if user already reacted with this emoji
      const userIndex = existingReaction.users.indexOf(userId);
      if (userIndex > -1) {
        // Remove reaction
        existingReaction.users.splice(userIndex, 1);
        if (existingReaction.users.length === 0) {
          message.reactions = message.reactions.filter(r => r.emoji !== emoji);
        }
      } else {
        // Add reaction
        existingReaction.users.push(userId);
      }
    } else {
      // Add new reaction
      message.reactions.push({
        emoji,
        users: [userId]
      });
    }

    await message.save();
    
    // Populate the message for response
    await message.populate('sender', 'username avatar');
    
    res.json({ message });
  } catch (error) {
    console.error('React to message error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
