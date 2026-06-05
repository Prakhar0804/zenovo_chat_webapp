import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Avatar,
  IconButton,
  Chip,
  Menu,
  MenuItem
} from '@mui/material';
import {
  MoreVert,
  Reply,
  Edit,
  Delete
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useSocket } from '../../contexts/SocketContext.tsx';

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

interface MessageComponentProps {
  message: Message;
  isOwn: boolean;
  onReply: (message: Message) => void;
}

const MessageComponent: React.FC<MessageComponentProps> = ({ 
  message, 
  isOwn, 
  onReply 
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [showReactions, setShowReactions] = useState(false);
  
  const { addReaction } = useSocket();

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleReaction = (emoji: string) => {
    addReaction(message._id, emoji);
    setShowReactions(false);
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const reactionEmojis = ['👍', '❤️', '😂', '😮', '😢', '😡'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      style={{
        display: 'flex',
        justifyContent: isOwn ? 'flex-end' : 'flex-start',
        marginBottom: 8,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: isOwn ? 'row-reverse' : 'row',
          alignItems: 'flex-start',
          gap: 1,
          maxWidth: '70%',
        }}
      >
        {!isOwn && (
          <Avatar
            src={message.sender.avatar}
            sx={{
              width: 32,
              height: 32,
              bgcolor: '#6c5ce7',
              fontSize: '14px',
            }}
          >
            {message.sender.username.charAt(0).toUpperCase()}
          </Avatar>
        )}

        <Box sx={{ position: 'relative' }}>
          {/* Reply to message */}
          {message.replyTo && (
            <Box
              sx={{
                mb: 0.5,
                p: 1,
                borderRadius: 1,
                bgcolor: 'rgba(255, 255, 255, 0.05)',
                borderLeft: '2px solid #6c5ce7',
                fontSize: '12px',
                color: 'rgba(255, 255, 255, 0.7)',
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 600 }}>
                Reply to {message.replyTo.sender.username}
              </Typography>
              <Typography variant="caption" sx={{ display: 'block', mt: 0.5 }}>
                {message.replyTo.content.length > 50 
                  ? `${message.replyTo.content.slice(0, 50)}...` 
                  : message.replyTo.content
                }
              </Typography>
            </Box>
          )}

          <Paper
            sx={{
              p: 2,
              background: isOwn 
                ? 'linear-gradient(45deg, #6c5ce7, #a29bfe)'
                : 'linear-gradient(45deg, #4a5568, #2d3748)',
              color: 'white',
              borderRadius: isOwn ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
              position: 'relative',
              minWidth: 120,
            }}
            onMouseEnter={() => setShowReactions(true)}
            onMouseLeave={() => setShowReactions(false)}
          >
            {/* Message header */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 0.5,
              }}
            >
              {!isOwn && (
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 600,
                    color: 'rgba(255, 255, 255, 0.9)',
                  }}
                >
                  {message.sender.username}
                </Typography>
              )}
              
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Typography
                  variant="caption"
                  sx={{
                    color: 'rgba(255, 255, 255, 0.6)',
                    fontSize: '10px',
                  }}
                >
                  {formatTime(message.createdAt)}
                </Typography>
                
                <IconButton
                  size="small"
                  onClick={handleMenuOpen}
                  sx={{
                    color: 'rgba(255, 255, 255, 0.6)',
                    '&:hover': {
                      color: 'white',
                    },
                  }}
                >
                  <MoreVert sx={{ fontSize: 16 }} />
                </IconButton>
              </Box>
            </Box>

            {/* Message content */}
            <Typography
              variant="body2"
              sx={{
                wordBreak: 'break-word',
                whiteSpace: 'pre-wrap',
                lineHeight: 1.4,
              }}
            >
              {message.content}
            </Typography>

            {/* Edited indicator */}
            {message.editedAt && (
              <Typography
                variant="caption"
                sx={{
                  color: 'rgba(255, 255, 255, 0.5)',
                  fontSize: '10px',
                  fontStyle: 'italic',
                  mt: 0.5,
                  display: 'block',
                }}
              >
                (edited)
              </Typography>
            )}

            {/* Quick reactions */}
            {showReactions && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                style={{
                  position: 'absolute',
                  top: -20,
                  left: isOwn ? -80 : 0,
                  display: 'flex',
                  background: 'rgba(0, 0, 0, 0.8)',
                  borderRadius: 20,
                  padding: '4px 8px',
                  gap: 4,
                  zIndex: 10,
                }}
              >
                {reactionEmojis.map((emoji) => (
                  <IconButton
                    key={emoji}
                    size="small"
                    onClick={() => handleReaction(emoji)}
                    sx={{
                      fontSize: '14px',
                      minWidth: 'auto',
                      p: 0.5,
                      '&:hover': {
                        transform: 'scale(1.2)',
                      },
                    }}
                  >
                    {emoji}
                  </IconButton>
                ))}
              </motion.div>
            )}
          </Paper>

          {/* Reactions */}
          {message.reactions && message.reactions.length > 0 && (
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 0.5,
                mt: 0.5,
                justifyContent: isOwn ? 'flex-end' : 'flex-start',
              }}
            >
              {message.reactions.map((reaction, index) => (
                <motion.div
                  key={`${reaction.emoji}-${index}`}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                >
                  <Chip
                    label={`${reaction.emoji} ${reaction.users.length}`}
                    size="small"
                    onClick={() => handleReaction(reaction.emoji)}
                    sx={{
                      height: 20,
                      fontSize: '10px',
                      bgcolor: 'rgba(108, 92, 231, 0.2)',
                      color: 'rgba(255, 255, 255, 0.8)',
                      '&:hover': {
                        bgcolor: 'rgba(108, 92, 231, 0.3)',
                      },
                    }}
                  />
                </motion.div>
              ))}
            </Box>
          )}

          {/* Context Menu */}
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            PaperProps={{
              sx: {
                background: 'linear-gradient(145deg, #4a5568 0%, #2d3748 100%)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              },
            }}
          >
            <MenuItem onClick={() => { onReply(message); handleMenuClose(); }}>
              <Reply sx={{ mr: 1, fontSize: 18 }} />
              Reply
            </MenuItem>
            {isOwn && (
              <MenuItem onClick={handleMenuClose}>
                <Edit sx={{ mr: 1, fontSize: 18 }} />
                Edit
              </MenuItem>
            )}
            {isOwn && (
              <MenuItem onClick={handleMenuClose}>
                <Delete sx={{ mr: 1, fontSize: 18 }} />
                Delete
              </MenuItem>
            )}
          </Menu>
        </Box>
      </Box>
    </motion.div>
  );
};

export default MessageComponent;
