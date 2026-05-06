import { Worker, Job } from 'bullmq';
import axios from 'axios';
import { redisConnection } from '../lib/redis.js';
import { monitorQueueName } from '../queues/monitor.queue.js';
import { prisma } from '../lib/prisma.js';
import { broadcastEvent } from '../lib/socket.js';
import { AlertService } from '../services/alert.service.js';

interface MonitorJobData {
  monitorId: string;
  url: string;
}

export function startMonitorWorker(): Worker<MonitorJobData> {
  const worker = new Worker<MonitorJobData>(
    monitorQueueName,
    async (job: Job<MonitorJobData>) => {
      const { monitorId, url } = job.data;
      
      let status = 0;
      let responseMs = 0;
      let isUp = false;

      const startTime = Date.now();
      try {
        const response = await axios.get(url, {
          timeout: 10000,
          validateStatus: () => true,
        });
        status = response.status;
        responseMs = Date.now() - startTime;
        isUp = status >= 200 && status < 300;
      } catch (error: any) {
        status = 0;
        responseMs = Date.now() - startTime;
        isUp = false;
      }

      // 1. Log every attempt
      const checkLog = await prisma.checkLog.create({
        data: { monitorId, status, responseMs },
      });

      // Broadcast log immediately
      broadcastEvent('monitor:log', {
        monitorId,
        log: {
          id: checkLog.id,
          monitorId: checkLog.monitorId,
          timestamp: checkLog.createdAt,
          statusCode: checkLog.status,
          responseTime: checkLog.responseMs,
          status: isUp ? "success" : "failure",
        }
      });

      // 2. If check failed and we have retries left, throw to trigger BullMQ retry
      const maxAttempts = job.opts.attempts || 1;
      console.log(`[Worker] Processing job ${job.id} for ${url} (Attempt ${job.attemptsMade + 1}/${maxAttempts})`);
      
      if (!isUp && job.attemptsMade < maxAttempts - 1) {
        console.log(`[Worker] Job ${job.id} check failed, triggering retry for ${url}`);
        throw new Error(`Attempt ${job.attemptsMade + 1} failed for ${url}`);
      }

      // 3. Finalize state change, incidents, and alerts
      const currentState = isUp ? 'UP' : 'DOWN';
      const redisKey = `monitor:state:${monitorId}`;
      const previousState = await redisConnection.get(redisKey);

      if (previousState !== currentState) {
        if (currentState === 'DOWN') {
          // Create Incident
          await prisma.incident.create({
            data: { monitorId, status: 'OPEN' }
          });

          await AlertService.triggerAlert({
            monitorId,
            url,
            status: 'DOWN',
            message: `🚨 [ALERT] Monitor ${url} went DOWN!`
          });
        } else if (previousState === 'DOWN') {
          // Resolve Incidents
          await prisma.incident.updateMany({
            where: { monitorId, status: 'OPEN' },
            data: { status: 'RESOLVED', resolvedAt: new Date() }
          });

          await AlertService.triggerAlert({
            monitorId,
            url,
            status: 'UP',
            message: `✅ [RECOVERY] Monitor ${url} is back UP!`
          });
        }
        
        broadcastEvent('monitor:update', {
          monitorId,
          status: currentState === 'UP' ? 'up' : 'down',
          url,
        });
      }

      // 4. Update status in Redis and DB
      await redisConnection.set(redisKey, currentState);

      await prisma.monitor.update({
        where: { id: monitorId },
        data: {
          currentStatus: currentState,
          lastCheckedAt: new Date(),
        }
      });

      console.log(`[Worker] Completed job ${job.id} for ${url} | Status: ${status} | State: ${currentState}`);
      return { status, isUp };
    },
    {
      connection: redisConnection,
      concurrency: 5,
    }
  );

  worker.on('failed', (job, err) => {
    if (job) {
      console.error(`[Worker] Job ${job.id} failed:`, err.message);
    }
  });

  return worker;
}
