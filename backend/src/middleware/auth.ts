import crypto from 'crypto';
import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { HttpError } from '../utils/errors';

export interface AuthContext {
  userId: string;
  username: string;
}

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthContext;
    }
  }
}

interface JwtClaims {
  sub: string;
  username: string;
}

let devFallbackSecret: string | null = null;
let warnedAboutFallback = false;

function getJwtSecret(): string {
  const configured = process.env.JWT_SECRET?.trim();
  if (configured) {
    return configured;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable must be set in production');
  }

  if (!devFallbackSecret) {
    devFallbackSecret = crypto.randomBytes(32).toString('hex');
  }

  if (!warnedAboutFallback && process.env.NODE_ENV !== 'test') {
    warnedAboutFallback = true;
    console.warn(
      '[cragbeta] WARNING: JWT_SECRET is not set. Using an ephemeral development signing key; tokens will invalidate on restart.'
    );
  }

  return devFallbackSecret;
}

export function signAuthToken(user: { id: string; username: string }): string {
  return jwt.sign({ sub: user.id, username: user.username }, getJwtSecret(), {
    expiresIn: '7d',
  });
}

export function verifyAuthToken(token: string): AuthContext {
  const decoded = jwt.verify(token, getJwtSecret()) as JwtClaims;
  if (!decoded || typeof decoded.sub !== 'string' || typeof decoded.username !== 'string') {
    throw new HttpError(401, 'Nieprawidłowy token uwierzytelniający.');
  }
  return {
    userId: decoded.sub,
    username: decoded.username,
  };
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return null;
  }
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    next(new HttpError(401, 'Wymagane uwierzytelnienie (brak tokenu Bearer).'));
    return;
  }

  try {
    req.authUser = verifyAuthToken(token);
    next();
  } catch {
    next(new HttpError(401, 'Nieprawidłowy lub wygasły token uwierzytelniający.'));
  }
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (token) {
    try {
      req.authUser = verifyAuthToken(token);
    } catch {
      // Ignore invalid optional token on public read endpoints
    }
  }
  next();
}
