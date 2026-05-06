import { z } from 'zod';

/** Validates the body for POST /monitors */
export const createMonitorSchema = z.object({
  url: z
    .string({ error: 'url is required' })
    .url('url must be a valid URL (include https://)'),
  retryAttempts: z.number().int().min(0).max(10).optional(),
});

/** Validates query params for GET /monitors/:id/logs */
export const logQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .transform((v) => (v !== undefined ? parseInt(v, 10) : 1))
    .pipe(z.number().int().positive()),
  limit: z
    .string()
    .optional()
    .transform((v) => (v !== undefined ? parseInt(v, 10) : 20))
    .pipe(z.number().int().min(1).max(100)),
});

export type CreateMonitorInput = z.infer<typeof createMonitorSchema>;
export type LogQueryInput = z.infer<typeof logQuerySchema>;
