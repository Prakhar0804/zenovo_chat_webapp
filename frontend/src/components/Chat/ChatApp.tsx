import React, { useState } from 'react';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Badge,
  Tooltip
} from '@mui/material';
import {
  Logout,
  Settings,
  DarkMode,
  LightMode,
  Notifications
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useSocket } from '../../contexts/SocketContext.tsx';
import { useTheme } from '../../contexts/ThemeContext.tsx';
import ChatSidebar from './ChatSidebar.tsx';
import ChatWindow from './ChatWindow.tsx';

const ChatApp: React.FC = () => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [currentRoom, setCurrentRoom] = useState('general');
  
  const { user, logout } = useAuth();
  const { onlineUsers } = useSocket();
  const { isDarkMode, toggleTheme } = useTheme();

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    handleMenuClose();
  };

  const handleToggleTheme = () => {
    toggleTheme();
    handleMenuClose();
  };

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <AppBar 
        position="static" 
        sx={{ 
          background: 'linear-gradient(45deg, #6c5ce7, #a29bfe)',
          boxShadow: '0 4px 20px rgba(108, 92, 231, 0.3)'
        }}
      >
        <Toolbar>
          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 600 }}>
              💬 Zenovo Chat
            </Typography>
          </motion.div>
          
          <Box sx={{ flexGrow: 1 }} />
          
          <motion.div
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            style={{ display: 'flex', alignItems: 'center', gap: 8 }}
          >
            <Tooltip title="Notifications">
              <IconButton color="inherit">
                <Badge badgeContent={0} color="error">
                  <Notifications />
                </Badge>
              </IconButton>
            </Tooltip>
            
            <Tooltip title="Account settings">
              <IconButton onClick={handleMenuOpen} sx={{ p: 0, ml: 1 }}>
                <Avatar
                  src={user?.avatar}
                  sx={{
                    bgcolor: '#4a5568',
                    border: '2px solid rgba(255, 255, 255, 0.2)',
                  }}
                >
                  {user?.username?.charAt(0).toUpperCase()}
                </Avatar>
              </IconButton>
            </Tooltip>
          </motion.div>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            PaperProps={{
              sx: {
                background: 'linear-gradient(145deg, #4a5568 0%, #2d3748 100%)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                mt: 1.5,
                minWidth: 200,
              },
            }}
          >
            <MenuItem onClick={handleToggleTheme}>
              {isDarkMode ? <LightMode sx={{ mr: 1 }} /> : <DarkMode sx={{ mr: 1 }} />}
              {isDarkMode ? 'Light Mode' : 'Dark Mode'}
            </MenuItem>
            <MenuItem onClick={handleMenuClose}>
              <Settings sx={{ mr: 1 }} />
              Settings
            </MenuItem>
            <MenuItem onClick={handleLogout}>
              <Logout sx={{ mr: 1 }} />
              Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      {/* Main Content */}
      <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <motion.div
          initial={{ x: -300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6, type: 'spring', stiffness: 100 }}
          style={{ width: '300px', flexShrink: 0 }}
        >
          <ChatSidebar 
            currentRoom={currentRoom}
            onRoomChange={setCurrentRoom}
            onlineUsers={onlineUsers}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          style={{ flex: 1, display: 'flex', flexDirection: 'column' }}
        >
          <ChatWindow currentRoom={currentRoom} />
        </motion.div>
      </Box>
    </Box>
  );
};

export default ChatApp;
