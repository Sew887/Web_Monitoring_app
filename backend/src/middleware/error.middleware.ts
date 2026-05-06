import { Request, Response, NextFunction } from 'express';

/** Typed application error with an HTTP status code. */
export class AppError extends Error {
  constructor(
    public readonly message: string,
    public readonly statusCode: number = 500,
  ) {
    super(message);
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Global error-handling middleware.
 * Must be the LAST middleware registered on the Express app.
 */
export function globalErrorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
    return;
  }

  // Unexpected errors — log full detail, hide from client
  console.error('[Unhandled Error]', err);

  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: err instanceof Error ? err.message : String(err)
  });
}
