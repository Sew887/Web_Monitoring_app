import axios from 'axios';
import { prisma } from '../lib/prisma.js';
import { redisConnection } from '../lib/redis.js';

interface AlertOptions {
  monitorId: string;
  url: string;
  status: 'UP' | 'DOWN';
  message: string;
}

export class AlertService {
  // Webhook URL (configured via environment variable)
  private static discordWebhookUrl = process.env.DISCORD_WEBHOOK_URL;
  // Prevent duplicate alerts for the same monitor and status within 5 minutes (300 seconds)
  private static THROTTLE_TTL_SECONDS = 300;

  /**
   * Processes and triggers alerts (Discord, etc.) with throttling.
   */
  public static async triggerAlert(options: AlertOptions): Promise<void> {
    const { monitorId, url, status, message } = options;

    // 1. Throttling
    // We use a Redis key that expires in THROTTLE_TTL_SECONDS.
    // If the key already exists (SET NX returns null/0), we skip sending the alert to prevent spam.
    const throttleKey = `alert:throttle:${monitorId}:${status}`;
    const setThrottle = await redisConnection.set(
      throttleKey,
      '1',
      'EX',
      this.THROTTLE_TTL_SECONDS,
      'NX'
    );

    if (!setThrottle) {
      console.log(`[AlertService] Throttled duplicate ${status} alert for monitor ${monitorId}`);
      return;
    }

    const alertsSent: string[] = [];

    // 2. Dispatch Alerts
    
    // --> Discord
    if (this.discordWebhookUrl) {
      try {
        await this.sendDiscordAlert(url, status, message);
        alertsSent.push('DISCORD');
        console.log(`[AlertService] Discord alert sent for ${monitorId}`);
      } catch (error: any) {
        console.error('[AlertService] Failed to send Discord alert:', error.message);
      }
    } else {
      console.log(`[AlertService] DISCORD_WEBHOOK_URL missing, skipping Discord alert for ${monitorId}`);
      // Pushing Mock for DB logging when webhook is not configured
      alertsSent.push('DISCORD_MOCK'); 
    }

    // --> Example Email / SMS stubs:
    // if (process.env.EMAIL_API_KEY) {
    //   await this.sendEmailAlert(...);
    //   alertsSent.push('EMAIL');
    // }

    // 3. Store Event in DB
    if (alertsSent.length > 0) {
      for (const type of alertsSent) {
        await prisma.alertEvent.create({
          data: {
            monitorId,
            type,
            status,
            message,
          }
        }).catch(err => {
          console.error('[AlertService] Failed to save AlertEvent to DB:', err.message);
        });
      }
    }
  }

  private static async sendDiscordAlert(url: string, status: 'UP' | 'DOWN', message: string): Promise<void> {
    if (!this.discordWebhookUrl) return;

    // Green for UP, Red for DOWN
    const color = status === 'UP' ? 3066993 : 15158332;
    
    const payload = {
      username: 'UptimeGuard',
      embeds: [
        {
          title: `Monitor ${status}: ${url}`,
          description: message,
          color,
          timestamp: new Date().toISOString(),
          footer: {
            text: 'UptimeGuard Alert System'
          }
        }
      ]
    };

    await axios.post(this.discordWebhookUrl, payload, {
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
