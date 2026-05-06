import { Queue } from 'bullmq';
import { redisConnection } from '../lib/redis.js';

export const monitorQueueName = 'monitor-queue';

export const monitorQueue = new Queue(monitorQueueName, {
  connection: redisConnection,
});

/**
 * Adds a repeatable job for a monitor.
 * Runs every 60 seconds.
 */
export async function addMonitorJob(monitorId: string, url: string, attempts: number = 3): Promise<void> {
  console.log(`[Queue] Adding jobs for monitor: ${url} (ID: ${monitorId})`);
  
  // Add immediate job so it checks right away
  await monitorQueue.add(
    'check-url-immediate',
    { monitorId, url },
    {
      jobId: `monitor-immediate-${monitorId}-${Date.now()}`,
      attempts: attempts,
      removeOnComplete: true,
      removeOnFail: false,
    }
  );

  // Add repeatable job
  await monitorQueue.add(
    'check-url',
    { monitorId, url },
    {
      jobId: `monitor-${monitorId}`, // ensures uniqueness for repeatability
      repeat: {
        every: 60000, // 60 seconds
      },
      attempts: attempts,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
      removeOnComplete: true, // keep redis clean
      removeOnFail: false,
    }
  );
}

/**
 * Removes a repeatable job for a monitor.
 */
export async function removeMonitorJob(monitorId: string): Promise<void> {
  const repeatableJobs = await monitorQueue.getRepeatableJobs();
  const job = repeatableJobs.find((j) => j.id === `monitor-${monitorId}`);
  if (job) {
    await monitorQueue.removeRepeatableByKey(job.key);
  }
}
