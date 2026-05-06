import { Request, Response, NextFunction } from 'express';
import { ZodType, ZodError } from 'zod';

type ValidationTarget = 'body' | 'query' | 'params';

/**
 * Generic Zod validation middleware factory.
 */
export function validate(schema: ZodType, target: ValidationTarget = 'body') {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      const errors = formatZodErrors(result.error);
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors,
      });
      return;
    }

    if (target === 'body') {
      req.body = result.data;
    } else {
      Object.keys(req[target]).forEach(key => delete (req[target] as any)[key]);
      Object.assign(req[target], result.data);
    }
    next();
  };
}

function formatZodErrors(error: ZodError): Record<string, string[]> {
  return error.issues.reduce<Record<string, string[]>>((acc, issue) => {
    const path = issue.path.join('.') || 'root';
    if (!acc[path]) acc[path] = [];
    acc[path].push(issue.message);
    return acc;
  }, {});
}
