import { Server as SocketIOServer } from 'socket.io';
import { Server as HttpServer } from 'http';
import { Redis } from 'ioredis';

const REDIS_URL = process.env['REDIS_URL'] || 'redis://localhost:6379';

// We create separate redis instances to avoid blocking issues when subscribing
export const redisPublisher = new Redis(REDIS_URL);
const redisSubscriber = new Redis(REDIS_URL);

let io: SocketIOServer;

export function initSocket(server: HttpServer): void {
  io = new SocketIOServer(server, {
    cors: {
      origin: process.env['CORS_ORIGIN'] || '*',
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Client connected to Socket.IO: ${socket.id}`);
    
    socket.on('disconnect', () => {
      console.log(`🔌 Client disconnected: ${socket.id}`);
    });
  });

  redisSubscriber.subscribe('monitor-events', (err, count) => {
    if (err) {
      console.error('Failed to subscribe to monitor-events:', err);
      return;
    }
    console.log(`📻 Subscribed to monitor-events channel on Redis. Count: ${count}`);
  });

  redisSubscriber.on('message', (channel, message) => {
    if (channel === 'monitor-events') {
      try {
        const payload = JSON.parse(message);
        // Payload should be { event: 'monitor:update', data: ... }
        if (payload.event && payload.data) {
          io.emit(payload.event, payload.data);
        }
      } catch (e) {
        console.error('Error parsing redis message', e);
      }
    }
  });
}

// Function that the worker or API can use to broadcast an event through Redis
export function broadcastEvent(event: string, data: any): void {
  const payload = JSON.stringify({ event, data });
  redisPublisher.publish('monitor-events', payload).catch((err) => {
    console.error('Failed to publish event to Redis:', err);
  });
}
