import { useEffect } from 'react';
import { io, Socket } from 'socket.io-client';

const API_URL = (import.meta as any).env.VITE_API_URL || 'http://localhost:3000';
export const socket: Socket = io(API_URL, {
  autoConnect: true,
});

export const useRealtime = () => {
  useEffect(() => {
    if (!socket.connected) {
      socket.connect();
    }
  }, []);

  return socket;
};
