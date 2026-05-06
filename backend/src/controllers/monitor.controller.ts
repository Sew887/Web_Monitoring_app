import { Request, Response, NextFunction } from 'express';
import * as monitorService from '../services/monitor.service.js';
import type { CreateMonitorInput, LogQueryInput } from '../validators/monitor.validator.js';

// ─── POST /monitors ──────────────────────────────────────────────────────────

/**
 * Create a new monitor.
 * Body is pre-validated by the `validate` middleware.
 */
export async function createMonitor(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body as CreateMonitorInput;
    const monitor = await monitorService.createMonitor({ 
      url: body.url,
      retryAttempts: body.retryAttempts 
    });
    res.status(201).json({ success: true, data: monitor });
  } catch (err) {
    next(err);
  }
}

// ─── GET /monitors ───────────────────────────────────────────────────────────

/**
 * List all monitors. Accepts optional `?userId=<uuid>` query param.
 */
export async function listMonitors(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId =
      typeof req.query['userId'] === 'string' ? req.query['userId'] : undefined;

    const monitors = await monitorService.listMonitors(userId);
    res.status(200).json({ success: true, data: monitors });
  } catch (err) {
    next(err);
  }
}

// ─── GET /monitors/:id/logs ───────────────────────────────────────────────────

/**
 * Get paginated check-logs for a specific monitor.
 * Query params are pre-validated by the `validate` middleware and coerced to numbers.
 */
export async function getMonitorLogs(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = req.params as { id: string };
    const query = req.query as unknown as LogQueryInput;
    const page = query.page ? Number(query.page) : 1;
    const limit = query.limit ? Number(query.limit) : 20;

    const result = await monitorService.getMonitorLogs(id, page, limit);
    res.status(200).json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
}

// ─── DELETE /monitors/:id ────────────────────────────────────────────────────

/**
 * Delete a monitor and its jobs.
 */
export async function deleteMonitor(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = req.params as { id: string };
    await monitorService.deleteMonitor(id);
    res.status(200).json({ success: true, message: 'Monitor deleted successfully' });
  } catch (err) {
    next(err);
  }
}
/**
 * Get uptime trend data.
 */
export async function getUptimeTrend(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const days = typeof req.query.days === 'string' ? parseInt(req.query.days) : 7;
    const trend = await monitorService.getUptimeTrend(days);
    res.status(200).json({ success: true, data: trend });
  } catch (err) {
    next(err);
  }
}

/**
 * Get incidents for a specific monitor.
 */
export async function getMonitorIncidents(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = req.params as { id: string };
    const incidents = await monitorService.getMonitorIncidents(id);
    res.status(200).json({ success: true, data: incidents });
  } catch (err) {
    next(err);
  }
}
