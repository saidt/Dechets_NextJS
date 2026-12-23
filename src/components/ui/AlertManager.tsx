import React, { useState, useEffect } from 'react';
import { Box, Alert, Stack, IconButton, useMediaQuery, useTheme } from '@mui/material';
import PushPinIcon from '@mui/icons-material/PushPin';
import PushPinOutlinedIcon from '@mui/icons-material/PushPinOutlined';
import CloseIcon from '@mui/icons-material/Close';
import { useAppContext } from '@/app/context/AppContext';
import { Notification } from '@/lib/types';
import { ALTERT_TIME } from '@/lib/consts';
import { consoleDebug } from '@/lib/consoleLog';

interface AlertItemProps {
  notification: Notification;
  onRemove: (id: number) => void;
  isMobile: boolean;
}

const AlertItem: React.FC<AlertItemProps> = ({ notification, onRemove, isMobile }) => {
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    if (pinned) return;

    const timer = setTimeout(() => {
      onRemove(notification.id);
    }, ALTERT_TIME);

    return () => clearTimeout(timer);
  }, [pinned, notification.id, onRemove]);

  return (
    <Alert
      severity={notification.severity}
      // Phones: plain background in the notification's colour; black or white text, whichever
      // reads better on it (getContrastText: the theme's contrastText is white for every colour)
      variant={isMobile ? "filled" : "outlined"}
      sx={(theme) => isMobile
        ? {
          width: '100%',
          bgcolor: theme.palette[notification.severity].main,
          color: theme.palette.getContrastText(theme.palette[notification.severity].main),
          boxShadow: theme.shadows[6],
          '& .MuiAlert-icon': { color: 'inherit' },
        }
        : {
          width: '100%',
          color: theme.palette[notification.severity].main,
          borderColor: theme.palette[notification.severity].main,
          '& .MuiAlert-icon': {
            color: theme.palette[notification.severity].main,
          },
        }}
      action={
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <IconButton
            aria-label={pinned ? "Unpin" : "Pin"}
            size="small"
            onClick={() => setPinned(!pinned)}
            color={pinned && !isMobile ? "primary" : "inherit"}
            sx={{ opacity: pinned ? 1 : 0.6, '&:hover': { opacity: 1 } }}
          >
            {pinned ? <PushPinIcon fontSize="inherit" /> : <PushPinOutlinedIcon fontSize="inherit" />}
          </IconButton>
          <IconButton
            aria-label="close"
            color="inherit"
            size="small"
            onClick={() => onRemove(notification.id)}
          >
            <CloseIcon fontSize="inherit" />
          </IconButton>
        </Box>
      }
    >
      {notification.message}
    </Alert>
  );
};

const AlertManager: React.FC = () => {
  const { notifications, removeNotification } = useAppContext();
  const theme = useTheme();
  // No noSsr: this box is rendered on the server too, and hydration kept its desktop
  // place (top right) on phones; without it, the first client render matches the server one
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  notifications.map((notification) => {
    consoleDebug(notification.severity);
  });

  return (
    <Box
      sx={isMobile
        // Phones: at the bottom of the screen, full width (newest nearest the bottom edge)
        ? {
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          p: 1,
          pb: 'calc(8px + env(safe-area-inset-bottom))',   // above the iPhone home bar
          zIndex: theme.zIndex.snackbar,
        }
        : {
          position: 'fixed',
          top: 80, // 64px (AppBar) + 16px margin
          right: 16,
          zIndex: theme.zIndex.snackbar,
          width: '100%',
          maxWidth: 360,
        }}
    >
      <Stack spacing={1}>
        {notifications.map((notification) => (
          <AlertItem
            key={notification.id}
            notification={notification}
            onRemove={removeNotification}
            isMobile={isMobile}
          />
        ))}
      </Stack>
    </Box>
  );
};

export default AlertManager;