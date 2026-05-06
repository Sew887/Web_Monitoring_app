import 'dotenv/config';
import { prisma } from './lib/prisma.js';
import { startMonitorWorker } from './workers/monitor.worker.js';
import { redisConnection } from './lib/redis.js';

async function main() {
  console.log('🚀 Starting UptimeGuard Worker Service...');
  
  await prisma.$connect();
  console.log('✅ Connected to PostgreSQL');
  
  // redisConnection connects automatically via ioredis
  console.log('✅ Connected to Redis');

  const worker = startMonitorWorker();
  console.log('✅ Monitor Worker is listening for jobs...');

  // Graceful Shutdown
  const shutdown = async (signal: string) => {
    console.log(`\n⚠️ Received ${signal}. Shutting down worker...`);
    await worker.close();
    await redisConnection.quit();
    await prisma.$disconnect();
    console.log('💤 Worker closed. Bye!');
    process.exit(0);
  };

  process.on('SIGTERM', () => { void shutdown('SIGTERM'); });
  process.on('SIGINT', () => { void shutdown('SIGINT'); });
}

main().catch(err => {
  console.error('❌ Failed to start worker:', err);
  process.exit(1);
});
