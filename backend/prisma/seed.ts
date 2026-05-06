/**
 * Prisma seed script — populates the DB with realistic demo data.
 * Run with: npm run db:seed
 */
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  console.log('🌱 Seeding database...');

  // ── Users ──────────────────────────────────────────────────────────────────
  const alice = await prisma.user.upsert({
    where: { email: 'alice@example.com' },
    update: {},
    create: { email: 'alice@example.com' },
  });

  const bob = await prisma.user.upsert({
    where: { email: 'bob@example.com' },
    update: {},
    create: { email: 'bob@example.com' },
  });

  console.log(`   👤 Users: ${alice.email}, ${bob.email}`);

  // ── Monitors ───────────────────────────────────────────────────────────────
  const monitor1 = await prisma.monitor.create({
    data: { url: 'https://example.com', userId: alice.id },
  });

  const monitor2 = await prisma.monitor.create({
    data: { url: 'https://api.example.com/health', userId: alice.id },
  });

  const monitor3 = await prisma.monitor.create({
    data: { url: 'https://dashboard.example.com', userId: bob.id },
  });

  console.log(`   📡 Monitors: ${monitor1.url}, ${monitor2.url}, ${monitor3.url}`);

  // ── CheckLogs ──────────────────────────────────────────────────────────────
  const statuses = [200, 200, 200, 500, 200, 0, 200, 200];

  for (const monitor of [monitor1, monitor2, monitor3]) {
    await prisma.checkLog.createMany({
      data: statuses.map((status, i) => ({
        monitorId: monitor.id,
        status,
        responseMs: status === 0 ? 30000 : Math.floor(Math.random() * 400) + 50,
        createdAt: new Date(Date.now() - i * 5 * 60 * 1000), // every 5 min
      })),
    });
  }

  console.log(`   📊 Check logs: ${statuses.length * 3} entries created`);
  console.log('✅ Seeding complete!');
}

main()
  .catch((err) => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
