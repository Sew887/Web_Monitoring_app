import { prisma } from '../lib/prisma.js';
import { AppError } from '../middleware/error.middleware.js';
import { addMonitorJob, removeMonitorJob } from '../queues/monitor.queue.js';
import type {
  Monitor,
  CheckLog,
  PaginatedResult,
} from '../types/index.js';

// ─── Monitor CRUD ────────────────────────────────────────────────────────────

/**
 * Creates a new monitor. If no user exists, creates a default one.
 */
export async function createMonitor(dto: { url: string, retryAttempts?: number }): Promise<any> {
  let user = await prisma.user.findFirst();
  if (!user) {
    user = await prisma.user.create({
      data: { email: 'default@example.com' },
    });
  }

  const duplicate = await prisma.monitor.findFirst({
    where: { userId: user.id, url: dto.url },
    select: { id: true },
  });

  if (duplicate) {
    throw new AppError(
      `A monitor for "${dto.url}" already exists`,
      409,
    );
  }

  const monitor = await prisma.monitor.create({
    data: { 
      url: dto.url, 
      userId: user.id, 
      currentStatus: "UNKNOWN",
      retryAttempts: dto.retryAttempts ?? 3
    },
  });

  // Add the repeatable job to the BullMQ queue
  await addMonitorJob(monitor.id, monitor.url, monitor.retryAttempts);
  
  console.log(`[API] Created monitor ${monitor.url} (ID: ${monitor.id}) and queued jobs`);

  return monitor;
}

/**
 * Returns all monitors with computed stats.
 */
export async function listMonitors(userId?: string): Promise<any[]> {
  const monitors = await prisma.monitor.findMany({
    where: userId ? { userId } : undefined,
    orderBy: { createdAt: 'desc' },
    include: {
      checkLogs: {
        orderBy: { createdAt: 'desc' },
        take: 1,
      }
    }
  });

  const now = new Date();
  const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  return Promise.all(monitors.map(async (m) => {
    const calculateUptime = async (since: Date) => {
      const stats = await prisma.checkLog.groupBy({
        by: ['status'],
        where: { monitorId: m.id, createdAt: { gte: since } },
        _count: true
      });
      let up = 0;
      let total = 0;
      stats.forEach(s => {
        total += s._count;
        if (s.status >= 200 && s.status < 300) {
          up += s._count;
        }
      });
      return total === 0 ? -1 : (up / total) * 100;
    };

    const [uptime24h, uptime7d, uptime30d] = await Promise.all([
      calculateUptime(twentyFourHoursAgo),
      calculateUptime(sevenDaysAgo),
      calculateUptime(thirtyDaysAgo)
    ]);

    const latestLog = m.checkLogs[0];
    const responseTime = latestLog ? latestLog.responseMs : -1;
    const status = m.currentStatus === 'UP' ? 'up' : m.currentStatus === 'DOWN' ? 'down' : 'unknown';

    return {
      id: m.id,
      name: m.url.replace(/^https?:\/\//, ''),
      url: m.url,
      status,
      uptime24h,
      uptime7d,
      uptime30d,
      lastChecked: m.lastCheckedAt || m.createdAt,
      responseTime,
      interval: 60,
    };
  }));
}

/**
 * Returns paginated check-logs for a given monitor.
 * Throws 404 if the monitor does not exist.
 */
export async function getMonitorLogs(
  monitorId: string,
  page: number,
  limit: number,
): Promise<PaginatedResult<CheckLog>> {
  const monitorExists = await prisma.monitor.findUnique({
    where: { id: monitorId },
    select: { id: true },
  });

  if (!monitorExists) {
    throw new AppError(`Monitor with id "${monitorId}" not found`, 404);
  }

  const skip = (page - 1) * limit;

  const [data, total] = await prisma.$transaction([
    prisma.checkLog.findMany({
      where: { monitorId },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.checkLog.count({ where: { monitorId } }),
  ]);

  return {
    data,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

/**
 * Deletes a monitor and its associated BullMQ job.
 */
export async function deleteMonitor(monitorId: string): Promise<void> {
  const monitorExists = await prisma.monitor.findUnique({
    where: { id: monitorId },
    select: { id: true },
  });

  if (!monitorExists) {
    throw new AppError(`Monitor with id "${monitorId}" not found`, 404);
  }

  await removeMonitorJob(monitorId);

  await prisma.monitor.delete({
    where: { id: monitorId },
  });
}
/**
 * Returns uptime trend data for the last X days.
 */
export async function getUptimeTrend(days: number = 7): Promise<any[]> {
  const trend = [];
  const now = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i + 1);
    
    const stats = await prisma.checkLog.groupBy({
      by: ['status'],
      where: {
        createdAt: {
          gte: startOfDay,
          lt: endOfDay
        }
      },
      _count: true
    });
    
    let up = 0;
    let total = 0;
    stats.forEach(s => {
      total += s._count;
      if (s.status >= 200 && s.status < 300) {
        up += s._count;
      }
    });
    
    trend.push({
      date: startOfDay.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      uptime: total === 0 ? 100 : (up / total) * 100
    });
  }
  
  return trend;
}

/**
 * Returns incident history for a monitor.
 */
export async function getMonitorIncidents(monitorId: string): Promise<any[]> {
  return prisma.incident.findMany({
    where: { monitorId },
    orderBy: { startedAt: 'desc' },
    take: 50
  });
}
