import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  IconButton,
  Chip,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  LinearProgress,
  Snackbar,
  Alert
} from '@mui/material';
import {
  Send,
  EmojiEmotions,
  AttachFile,
  Reply,
  Image,
  Description,
  Close
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import EmojiPicker, { Theme } from 'emoji-picker-react';
import { useSocket } from '../../contexts/SocketContext.tsx';
import { useAuth } from '../../contexts/AuthContext.tsx';
import MessageComponent from './MessageComponent.tsx';
import TypingIndicator from './TypingIndicator.tsx';

interface ChatWindowProps {
  currentRoom: string;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ currentRoom }) => {
  const [message, setMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [replyTo, setReplyTo] = useState<any>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [attachMenuAnchor, setAttachMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showFilePreview, setShowFilePreview] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showSnackbar, setShowSnackbar] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { user } = useAuth();
  const { messages, sendMessage, setTyping, typingUsers } = useSocket();

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle typing indicator
  useEffect(() => {
    if (message.trim() && !isTyping) {
      setIsTyping(true);
      setTyping(true, currentRoom);
    }
    
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    typingTimeoutRef.current = setTimeout(() => {
      if (isTyping) {
        setIsTyping(false);
        setTyping(false, currentRoom);
      }
    }, 1000);

    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [message, currentRoom, isTyping, setTyping]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!message.trim()) return;

    sendMessage(
      message,
      currentRoom,
      'text',
      replyTo?._id
    );

    setMessage('');
    setReplyTo(null);
    setShowEmojiPicker(false);
    
    // Clear typing indicator
    if (isTyping) {
      setIsTyping(false);
      setTyping(false, currentRoom);
    }
  };

  const handleEmojiSelect = (emojiData: any) => {
    setMessage(prev => prev + emojiData.emoji);
    inputRef.current?.focus();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  const handleAttachClick = (event: React.MouseEvent<HTMLElement>) => {
    setAttachMenuAnchor(event.currentTarget);
  };

  const handleAttachClose = () => {
    setAttachMenuAnchor(null);
  };

  const handleFileSelect = (type: 'image' | 'document') => {
    if (fileInputRef.current) {
      fileInputRef.current.accept = type === 'image' ? 'image/*' : '*';
      fileInputRef.current.click();
    }
    handleAttachClose();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setShowFilePreview(true);
    }
  };

  const handleFileUpload = () => {
    if (selectedFile) {
      // Simulate upload progress
      setUploadProgress(0);
      const interval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            // Send file message
            sendMessage(
              `📎 ${selectedFile.name}`,
              currentRoom,
              selectedFile.type.startsWith('image/') ? 'image' : 'file'
            );
            setShowFilePreview(false);
            setSelectedFile(null);
            setSnackbarMessage('File shared successfully!');
            setShowSnackbar(true);
            return 100;
          }
          return prev + 10;
        });
      }, 100);
    }
  };

  const handleCancelUpload = () => {
    setShowFilePreview(false);
    setSelectedFile(null);
    setUploadProgress(0);
  };

  const roomMessages = messages.filter(msg => msg.room === currentRoom);
  const currentTypingUsers = typingUsers.filter(typingUser => typingUser.userId !== user?.id);

  return (
    <Box 
      sx={{ 
        height: '100%', 
        display: 'flex', 
        flexDirection: 'column',
        background: 'linear-gradient(180deg, #2d3748 0%, #1a202c 100%)',
      }}
    >
      {/* Chat Header */}
      <Paper
        sx={{
          p: 2,
          background: 'linear-gradient(90deg, #4a5568 0%, #2d3748 100%)',
          borderRadius: 0,
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        }}
      >
        <motion.div
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <Typography 
            variant="h6" 
            sx={{ 
              fontWeight: 600,
              color: 'white',
              textTransform: 'capitalize',
              display: 'flex',
              alignItems: 'center',
              gap: 1
            }}
          >
            #{currentRoom}
            <Chip
              label={`${roomMessages.length} messages`}
              size="small"
              sx={{
                bgcolor: 'rgba(108, 92, 231, 0.2)',
                color: '#a29bfe',
                fontSize: '11px'
              }}
            />
          </Typography>
        </motion.div>
      </Paper>

      {/* Messages Area */}
      <Box 
        sx={{ 
          flex: 1, 
          overflow: 'auto',
          p: 2,
          display: 'flex',
          flexDirection: 'column',
          gap: 1
        }}
      >
        <AnimatePresence>
          {roomMessages.map((msg, index) => (
            <motion.div
              key={msg._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <MessageComponent
                message={msg}
                isOwn={msg.sender._id === user?.id}
                onReply={setReplyTo}
              />
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing Indicator */}
        {currentTypingUsers.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <TypingIndicator users={currentTypingUsers} />
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </Box>

      {/* Reply Preview */}
      {replyTo && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
        >
          <Box
            sx={{
              mx: 2,
              p: 1,
              bgcolor: 'rgba(108, 92, 231, 0.1)',
              borderRadius: 1,
              borderLeft: '3px solid #6c5ce7',
              display: 'flex',
              alignItems: 'center',
              gap: 1
            }}
          >
            <Reply sx={{ color: '#6c5ce7', fontSize: 16 }} />
            <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
              Replying to {replyTo.sender.username}
            </Typography>
            <IconButton
              size="small"
              onClick={() => setReplyTo(null)}
              sx={{ color: 'rgba(255, 255, 255, 0.5)' }}
            >
              ×
            </IconButton>
          </Box>
        </motion.div>
      )}

      {/* Message Input */}
      <Box sx={{ p: 2, position: 'relative' }}>
        {/* Emoji Picker */}
        {showEmojiPicker && (
          <Box
            sx={{
              position: 'absolute',
              bottom: '100%',
              right: 16,
              zIndex: 1000,
            }}
          >
            <EmojiPicker
              onEmojiClick={handleEmojiSelect}
              theme={Theme.DARK}
              height={400}
            />
          </Box>
        )}

        <Paper
          component="form"
          onSubmit={handleSendMessage}
          sx={{
            p: 1,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            background: 'linear-gradient(90deg, #4a5568 0%, #2d3748 100%)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          <IconButton
            color="primary"
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
          >
            <EmojiEmotions />
          </IconButton>

          <IconButton
            color="primary"
            onClick={handleAttachClick}
          >
            <AttachFile />
          </IconButton>

          <TextField
            ref={inputRef}
            fullWidth
            multiline
            maxRows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={`Message #${currentRoom}`}
            variant="outlined"
            size="small"
            sx={{
              '& .MuiOutlinedInput-root': {
                bgcolor: 'transparent',
                '& fieldset': {
                  border: 'none',
                },
                '& input, & textarea': {
                  color: 'white',
                },
              },
              '& .MuiInputBase-input::placeholder': {
                color: 'rgba(255, 255, 255, 0.5)',
                opacity: 1,
              },
            }}
          />

          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <IconButton
              type="submit"
              disabled={!message.trim()}
              sx={{
                background: message.trim() 
                  ? 'linear-gradient(45deg, #6c5ce7, #a29bfe)' 
                  : 'transparent',
                color: message.trim() ? 'white' : 'rgba(255, 255, 255, 0.3)',
                '&:hover': {
                  background: message.trim() 
                    ? 'linear-gradient(45deg, #5a4fcf, #9085e0)' 
                    : 'rgba(255, 255, 255, 0.05)',
                },
              }}
            >
              <Send />
            </IconButton>
          </motion.div>
        </Paper>
      </Box>

      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      {/* Attach menu */}
      <Menu
        anchorEl={attachMenuAnchor}
        open={Boolean(attachMenuAnchor)}
        onClose={handleAttachClose}
        PaperProps={{
          sx: {
            background: 'linear-gradient(145deg, #4a5568 0%, #2d3748 100%)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          },
        }}
      >
        <MenuItem onClick={() => handleFileSelect('image')}>
          <Image sx={{ mr: 1 }} />
          Image
        </MenuItem>
        <MenuItem onClick={() => handleFileSelect('document')}>
          <Description sx={{ mr: 1 }} />
          Document
        </MenuItem>
      </Menu>

      {/* File preview dialog */}
      <Dialog
        open={showFilePreview}
        onClose={handleCancelUpload}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            background: 'linear-gradient(145deg, #4a5568 0%, #2d3748 100%)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          },
        }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          Share File
          <IconButton onClick={handleCancelUpload} size="small">
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          {selectedFile && (
            <Box sx={{ textAlign: 'center', py: 2 }}>
              {selectedFile.type.startsWith('image/') ? (
                <img
                  src={URL.createObjectURL(selectedFile)}
                  alt="Preview"
                  style={{ maxWidth: '100%', maxHeight: '300px', borderRadius: '8px' }}
                />
              ) : (
                <Box sx={{ py: 4 }}>
                  <Description sx={{ fontSize: 64, color: '#6c5ce7', mb: 2 }} />
                  <Typography variant="h6">{selectedFile.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </Typography>
                </Box>
              )}
              {uploadProgress > 0 && uploadProgress < 100 && (
                <LinearProgress
                  variant="determinate"
                  value={uploadProgress}
                  sx={{ mt: 2, borderRadius: 1 }}
                />
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelUpload}>Cancel</Button>
          <Button
            onClick={handleFileUpload}
            variant="contained"
            disabled={uploadProgress > 0 && uploadProgress < 100}
            sx={{
              background: 'linear-gradient(45deg, #6c5ce7, #a29bfe)',
              '&:hover': {
                background: 'linear-gradient(45deg, #5a4fcf, #9085e0)',
              },
            }}
          >
            Share
          </Button>
        </DialogActions>
      </Dialog>

      {/* Success snackbar */}
      <Snackbar
        open={showSnackbar}
        autoHideDuration={3000}
        onClose={() => setShowSnackbar(false)}
      >
        <Alert onClose={() => setShowSnackbar(false)} severity="success">
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ChatWindow;
