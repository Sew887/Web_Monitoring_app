import { Redis } from 'ioredis';

const redisUrl = process.env['REDIS_URL'] || 'redis://localhost:6379';

// Shared connection required by BullMQ
export const redisConnection = new Redis(redisUrl, {
  maxRetriesPerRequest: null,
});

redisConnection.on('error', (err) => {
  console.error('[Redis Error]', err);
});
