import React from 'react';
import { Box, Typography, Avatar } from '@mui/material';
import { motion } from 'framer-motion';

interface TypingUser {
  userId: string;
  username: string;
}

interface TypingIndicatorProps {
  users: TypingUser[];
}

const TypingIndicator: React.FC<TypingIndicatorProps> = ({ users }) => {
  if (users.length === 0) return null;

  const getTypingText = () => {
    if (users.length === 1) {
      return `${users[0].username} is typing...`;
    } else if (users.length === 2) {
      return `${users[0].username} and ${users[1].username} are typing...`;
    } else {
      return `${users[0].username} and ${users.length - 1} others are typing...`;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          p: 1,
          borderRadius: 2,
          bgcolor: 'rgba(255, 255, 255, 0.05)',
          maxWidth: 'fit-content',
        }}
      >
        <Avatar
          sx={{
            width: 24,
            height: 24,
            bgcolor: '#6c5ce7',
            fontSize: '12px',
          }}
        >
          {users[0].username.charAt(0).toUpperCase()}
        </Avatar>
        
        <Typography
          variant="body2"
          sx={{
            color: 'rgba(255, 255, 255, 0.7)',
            fontStyle: 'italic',
            fontSize: '13px',
          }}
        >
          {getTypingText()}
        </Typography>
        
        {/* Animated dots */}
        <Box sx={{ display: 'flex', gap: 0.3 }}>
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
                delay: i * 0.2,
              }}
              style={{
                width: 4,
                height: 4,
                borderRadius: '50%',
                backgroundColor: '#6c5ce7',
              }}
            />
          ))}
        </Box>
      </Box>
    </motion.div>
  );
};

export default TypingIndicator;
