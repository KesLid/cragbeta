import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { HttpError } from '../utils/errors';

interface PgLikeError {
  code?: string;
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Błąd walidacji danych wejściowych.',
      details: err.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
    return;
  }

  if (err instanceof HttpError) {
    res.status(err.statusCode).json({
      error: err.message,
      ...(err.details !== undefined ? { details: err.details } : {}),
    });
    return;
  }

  if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
    res.status(400).json({
      error: 'Nieprawidłowy format JSON w treści żądania.',
    });
    return;
  }

  const pgErr = err as PgLikeError | null;
  if (pgErr && typeof pgErr === 'object' && typeof pgErr.code === 'string') {
    if (pgErr.code === '23505') {
      res.status(409).json({ error: 'Zasób o podanych unikalnych danych już istnieje.' });
      return;
    }
    if (pgErr.code === '23503') {
      res.status(400).json({ error: 'Odwołanie do nieistniejącego zasobu powiązanego.' });
      return;
    }
    if (pgErr.code === '23514') {
      res.status(400).json({ error: 'Dane naruszają ograniczenia spójności bazy danych.' });
      return;
    }
  }

  if (process.env.NODE_ENV !== 'test') {
    console.error('[cragbeta] Unhandled error:', err);
  }

  res.status(500).json({
    error: 'Wystąpił nieoczekiwany błąd serwera.',
  });
}
