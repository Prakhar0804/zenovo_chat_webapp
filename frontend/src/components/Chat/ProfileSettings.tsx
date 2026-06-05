import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Avatar,
  Box,
  Typography,
  IconButton,
  Divider,
  Switch,
  FormControlLabel,
  Chip,
  Paper
} from '@mui/material';
import {
  Close,
  PhotoCamera,
  Edit,
  Save,
  Cancel
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useTheme } from '../../contexts/ThemeContext.tsx';

interface ProfileSettingsProps {
  open: boolean;
  onClose: () => void;
}

const ProfileSettings: React.FC<ProfileSettingsProps> = ({ open, onClose }) => {
  const { user } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  
  const [isEditing, setIsEditing] = useState(false);
  const [username, setUsername] = useState(user?.username || '');
  const [email, setEmail] = useState(user?.email || '');
  const [bio, setBio] = useState('Chat enthusiast 💬');
  const [status, setStatus] = useState('online');
  const [notifications, setNotifications] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [selectedAvatar, setSelectedAvatar] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedAvatar(file);
      const reader = new FileReader();
      reader.onload = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    // Here you would normally save to backend
    setIsEditing(false);
    // Show success message
  };

  const handleCancel = () => {
    setIsEditing(false);
    setUsername(user?.username || '');
    setEmail(user?.email || '');
    setSelectedAvatar(null);
    setAvatarPreview(null);
  };

  const statusOptions = [
    { value: 'online', label: 'Online', color: '#4ade80' },
    { value: 'away', label: 'Away', color: '#fbbf24' },
    { value: 'busy', label: 'Busy', color: '#f87171' },
    { value: 'invisible', label: 'Invisible', color: '#6b7280' }
  ];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          background: 'linear-gradient(145deg, #4a5568 0%, #2d3748 100%)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: 3,
        },
      }}
    >
      <DialogTitle sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        pb: 1
      }}>
        <Typography variant="h5" sx={{ fontWeight: 600 }}>
          Profile Settings
        </Typography>
        <IconButton onClick={onClose} size="small">
          <Close />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pb: 1 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          
          {/* Profile Section */}
          <Paper sx={{ 
            p: 3, 
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: 2
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Profile Information
              </Typography>
              <IconButton 
                onClick={() => setIsEditing(!isEditing)}
                sx={{ ml: 'auto' }}
              >
                {isEditing ? <Cancel /> : <Edit />}
              </IconButton>
            </Box>

            <Box sx={{ display: 'flex', gap: 3, alignItems: 'flex-start' }}>
              {/* Avatar */}
              <Box sx={{ position: 'relative' }}>
                <Avatar
                  src={avatarPreview || user?.avatar}
                  sx={{
                    width: 80,
                    height: 80,
                    bgcolor: '#6c5ce7',
                    fontSize: '32px',
                    border: '3px solid rgba(255, 255, 255, 0.2)',
                  }}
                >
                  {user?.username?.charAt(0).toUpperCase()}
                </Avatar>
                {isEditing && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    style={{ position: 'absolute', bottom: -5, right: -5 }}
                  >
                    <IconButton
                      component="label"
                      size="small"
                      sx={{
                        bgcolor: '#6c5ce7',
                        color: 'white',
                        '&:hover': { bgcolor: '#5a4fcf' }
                      }}
                    >
                      <PhotoCamera fontSize="small" />
                      <input
                        type="file"
                        hidden
                        accept="image/*"
                        onChange={handleAvatarChange}
                      />
                    </IconButton>
                  </motion.div>
                )}
              </Box>

              {/* Profile Fields */}
              <Box sx={{ flex: 1 }}>
                <TextField
                  label="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={!isEditing}
                  fullWidth
                  sx={{ mb: 2 }}
                />
                
                <TextField
                  label="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={!isEditing}
                  fullWidth
                  sx={{ mb: 2 }}
                />

                <TextField
                  label="Bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  disabled={!isEditing}
                  fullWidth
                  multiline
                  rows={2}
                />
              </Box>
            </Box>

            {/* Status */}
            <Box sx={{ mt: 3 }}>
              <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                Status
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {statusOptions.map((option) => (
                  <Chip
                    key={option.value}
                    label={option.label}
                    onClick={() => setStatus(option.value)}
                    variant={status === option.value ? 'filled' : 'outlined'}
                    sx={{
                      bgcolor: status === option.value ? option.color : 'transparent',
                      borderColor: option.color,
                      color: status === option.value ? 'white' : option.color,
                      '&:hover': {
                        bgcolor: status === option.value ? option.color : `${option.color}20`,
                      }
                    }}
                  />
                ))}
              </Box>
            </Box>
          </Paper>

          {/* Preferences Section */}
          <Paper sx={{ 
            p: 3, 
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: 2
          }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              Preferences
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={isDarkMode}
                    onChange={toggleTheme}
                    color="primary"
                  />
                }
                label="Dark Mode"
              />

              <FormControlLabel
                control={
                  <Switch
                    checked={notifications}
                    onChange={(e) => setNotifications(e.target.checked)}
                    color="primary"
                  />
                }
                label="Push Notifications"
              />

              <FormControlLabel
                control={
                  <Switch
                    checked={soundEnabled}
                    onChange={(e) => setSoundEnabled(e.target.checked)}
                    color="primary"
                  />
                }
                label="Sound Effects"
              />
            </Box>
          </Paper>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 1 }}>
        <Button onClick={onClose} variant="outlined">
          Close
        </Button>
        {isEditing && (
          <>
            <Button onClick={handleCancel} variant="outlined">
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              variant="contained"
              startIcon={<Save />}
              sx={{
                background: 'linear-gradient(45deg, #6c5ce7, #a29bfe)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #5a4fcf, #9085e0)',
                },
              }}
            >
              Save Changes
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default ProfileSettings;
