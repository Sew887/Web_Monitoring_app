import { Router } from 'express';
import { validate } from '../middleware/validate.middleware.js';
import {
  createMonitorSchema,
  logQuerySchema,
} from '../validators/monitor.validator.js';
import {
  createMonitor,
  listMonitors,
  getMonitorLogs,
  deleteMonitor,
  getUptimeTrend,
  getMonitorIncidents,
} from '../controllers/monitor.controller.js';

const router = Router();

/**
 * POST /monitors
 * Create a new uptime monitor.
 */
router.post('/', validate(createMonitorSchema, 'body'), createMonitor);

/**
 * GET /monitors
 * List all monitors. Optional query: ?userId=<uuid>
 */
router.get('/', listMonitors);

/**
 * GET /monitors/uptime-trend
 * Get overall uptime trend data.
 */
router.get('/uptime-trend', getUptimeTrend);


/**
 * GET /monitors/:id/logs
 * Get paginated check logs for a monitor.
 * Optional query: ?page=1&limit=20
 */
router.get(
  '/:id/logs',
  validate(logQuerySchema, 'query'),
  getMonitorLogs,
);

/**
 * DELETE /monitors/:id
 * Delete a monitor and its jobs.
 */
router.delete('/:id', deleteMonitor);

/**
 * GET /monitors/:id/incidents
 * Get incident history for a monitor.
 */
router.get('/:id/incidents', getMonitorIncidents);


export default router;
