import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { AUTH_COOKIE, verifyToken } from '../utils/token.js';

/**
 * Runs on every request: if a valid auth cookie is present, attaches the
 * logged-in user to `req.user`. Never blocks the request on its own.
 */
export async function loadUser(req, _res, next) {
  req.user = null;
  const token = req.cookies?.[AUTH_COOKIE];
  if (!token) return next();

  try {
    const { id } = verifyToken(token);
    const user = await User.findById(id);
    if (user?.isActive) req.user = user;
  } catch {
    // Invalid or expired token: treat the request as anonymous.
  }
  next();
}

/** Blocks the request unless a user is logged in. */
export function requireAuth(req, _res, next) {
  if (!req.user) throw ApiError.unauthorized();
  next();
}

/** Blocks the request unless the logged-in user has one of the given roles. */
export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) throw ApiError.unauthorized();
    if (!roles.includes(req.user.role)) throw ApiError.forbidden();
    next();
  };
}

export const isAdmin = (req) => req.user?.role === 'admin';
