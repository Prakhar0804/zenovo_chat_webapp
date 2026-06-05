import React from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Divider,
  Badge,
  Avatar,
  Paper
} from '@mui/material';
import {
  Tag,
  Public,
  Lock,
  People,
  Circle
} from '@mui/icons-material';
import { motion } from 'framer-motion';

interface ChatSidebarProps {
  currentRoom: string;
  onRoomChange: (room: string) => void;
  onlineUsers: string[];
}

const rooms = [
  { id: 'general', name: 'General', icon: Public, description: 'General discussion' },
  { id: 'random', name: 'Random', icon: Tag, description: 'Random chats' },
  { id: 'tech', name: 'Tech Talk', icon: Lock, description: 'Technology discussions' },
  { id: 'gaming', name: 'Gaming', icon: People, description: 'Gaming community' },
];

const ChatSidebar: React.FC<ChatSidebarProps> = ({ 
  currentRoom, 
  onRoomChange, 
  onlineUsers 
}) => {
  return (
    <Paper
      sx={{
        height: '100%',
        background: 'linear-gradient(180deg, #4a5568 0%, #2d3748 100%)',
        borderRadius: 0,
        borderRight: '1px solid rgba(255, 255, 255, 0.1)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Rooms Section */}
      <Box sx={{ p: 2 }}>
        <Typography 
          variant="h6" 
          sx={{ 
            mb: 2, 
            fontWeight: 600,
            color: 'rgba(255, 255, 255, 0.9)',
            display: 'flex',
            alignItems: 'center',
            gap: 1
          }}
        >
          💬 Channels
        </Typography>
        
        <List sx={{ p: 0 }}>
          {rooms.map((room, index) => {
            const IconComponent = room.icon;
            const isActive = currentRoom === room.id;
            
            return (
              <motion.div
                key={room.id}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <ListItem sx={{ p: 0, mb: 1 }}>
                  <ListItemButton
                    selected={isActive}
                    onClick={() => onRoomChange(room.id)}
                    sx={{
                      borderRadius: 2,
                      background: isActive 
                        ? 'linear-gradient(45deg, #6c5ce7, #a29bfe)' 
                        : 'transparent',
                      '&:hover': {
                        background: isActive 
                          ? 'linear-gradient(45deg, #5a4fcf, #9085e0)'
                          : 'rgba(255, 255, 255, 0.05)',
                      },
                      '&.Mui-selected': {
                        background: 'linear-gradient(45deg, #6c5ce7, #a29bfe)',
                        '&:hover': {
                          background: 'linear-gradient(45deg, #5a4fcf, #9085e0)',
                        },
                      },
                    }}
                  >
                    <ListItemIcon>
                      <IconComponent 
                        sx={{ 
                          color: isActive ? 'white' : 'rgba(255, 255, 255, 0.7)',
                          fontSize: 20
                        }} 
                      />
                    </ListItemIcon>
                    <ListItemText
                      primary={room.name}
                      secondary={room.description}
                      primaryTypographyProps={{
                        fontWeight: isActive ? 600 : 400,
                        color: isActive ? 'white' : 'rgba(255, 255, 255, 0.9)',
                        fontSize: '14px'
                      }}
                      secondaryTypographyProps={{
                        color: isActive ? 'rgba(255, 255, 255, 0.7)' : 'rgba(255, 255, 255, 0.5)',
                        fontSize: '12px'
                      }}
                    />
                    <Badge 
                      badgeContent={0} 
                      color="error" 
                      sx={{ 
                        '& .MuiBadge-badge': { 
                          fontSize: '10px',
                          height: 16,
                          minWidth: 16
                        } 
                      }} 
                    />
                  </ListItemButton>
                </ListItem>
              </motion.div>
            );
          })}
        </List>
      </Box>

      <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.1)' }} />

      {/* Online Users Section */}
      <Box sx={{ p: 2, flex: 1, overflow: 'auto' }}>
        <Typography 
          variant="h6" 
          sx={{ 
            mb: 2, 
            fontWeight: 600,
            color: 'rgba(255, 255, 255, 0.9)',
            display: 'flex',
            alignItems: 'center',
            gap: 1
          }}
        >
          🟢 Online ({onlineUsers.length})
        </Typography>
        
        <List sx={{ p: 0 }}>
          {onlineUsers.map((userId, index) => (
            <motion.div
              key={userId}
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <ListItem sx={{ p: 0, mb: 0.5 }}>
                <ListItemButton
                  sx={{
                    borderRadius: 1,
                    py: 0.5,
                    '&:hover': {
                      background: 'rgba(255, 255, 255, 0.05)',
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 32 }}>
                    <Badge
                      overlap="circular"
                      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                      badgeContent={
                        <Circle sx={{ color: '#4ade80', fontSize: 8 }} />
                      }
                    >
                      <Avatar 
                        sx={{ 
                          width: 24, 
                          height: 24,
                          bgcolor: '#6c5ce7',
                          fontSize: '12px'
                        }}
                      >
                        U
                      </Avatar>
                    </Badge>
                  </ListItemIcon>
                  <ListItemText
                    primary={`User ${userId.slice(-4)}`}
                    primaryTypographyProps={{
                      fontSize: '13px',
                      color: 'rgba(255, 255, 255, 0.8)'
                    }}
                  />
                </ListItemButton>
              </ListItem>
            </motion.div>
          ))}
        </List>
      </Box>
    </Paper>
  );
};

export default ChatSidebar;
