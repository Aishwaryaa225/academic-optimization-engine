import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      const socketUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const newSocket = io(socketUrl, {
        auth: { token: localStorage.getItem('token') },
        transports: ['websocket', 'polling'],
        reconnectionAttempts: 2,
        timeout: 5000,
      });

      newSocket.on('notification', (notification) => {
        setNotifications(prev => [notification, ...prev]);
      });

      setSocket(newSocket);

      return () => { newSocket.close(); };
    }
  }, [user]);

  const emitNotification = (data) => {
    if (socket) {
      socket.emit('send_notification', data);
    }
  };

  const markNotificationRead = (notificationId) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === notificationId ? { ...notif, read: true } : notif
      )
    );
  };

  const value = {
    socket,
    notifications,
    emitNotification,
    markNotificationRead
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};
