import 'dotenv/config';
import { createApp } from './app.js';
import { prisma } from './lib/prisma.js';
import { initSocket } from './lib/socket.js';

const PORT = Number(process.env['PORT']) || 3000;

async function main(): Promise<void> {
  await prisma.$connect();
  console.log('✅ Database connected');

  const app = createApp();

  const server = app.listen(PORT, () => {
    console.log(`🚀 UptimeGuard API running on http://localhost:${PORT}`);
    console.log(`   Environment : ${process.env['NODE_ENV'] ?? 'development'}`);
    console.log(`   Health check: http://localhost:${PORT}/health`);
  });

  // Initialize Socket.IO
  initSocket(server);

  // ─── Graceful Shutdown ────────────────────────────────────────────────────

  const shutdown = async (signal: string): Promise<void> => {
    console.log(`\n⚠️  Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await prisma.$disconnect();
      console.log('💤 Server closed. Bye!');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => { void shutdown('SIGTERM'); });
  process.on('SIGINT', () => { void shutdown('SIGINT'); });
}

main().catch((err) => {
  console.error('❌ Failed to start server:', err);
  process.exit(1);
});
