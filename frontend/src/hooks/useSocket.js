import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import { useAuth } from './useAuth';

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
      const token = localStorage.getItem('token');
      const newSocket = io(process.env.REACT_APP_SOCKET_URL || '', {
        auth: { token }
      });

      newSocket.on('connect', () => {
        console.log('Connected to server');
      });

      newSocket.on('new_meeting', (meeting) => {
        setNotifications(prev => [...prev, {
          id: Date.now(),
          type: 'new_meeting',
          message: `New meeting request from ${meeting.student_email}`,
          data: meeting
        }]);
      });

      newSocket.on('meeting_update', (update) => {
        setNotifications(prev => [...prev, {
          id: Date.now(),
          type: 'meeting_update',
          message: `Meeting ${update.action}ed`,
          data: update
        }]);
      });

      newSocket.on('faculty_status_update', (faculty) => {
        // This will be handled by components that need to update faculty lists
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    }
  }, [user]);

  const clearNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const value = {
    socket,
    notifications,
    clearNotification,
    clearAllNotifications
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};