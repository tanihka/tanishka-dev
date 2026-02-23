import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d';
const COOKIE_NAME = 'admin_token';

/**
 * Parse a human-readable duration string (e.g. "1d", "2h", "30m") into seconds.
 */
function parseDurationToSeconds(dur) {
  if (typeof dur === 'number') return dur;
  const match = String(dur).match(/^(\d+)([smhd])$/);
  if (!match) return 86400; // default 1 day
  const value = parseInt(match[1], 10);
  const unit = match[2];
  switch (unit) {
    case 's': return value;
    case 'm': return value * 60;
    case 'h': return value * 3600;
    case 'd': return value * 86400;
    default: return 86400;
  }
}

/**
 * Sign a JWT with the admin payload.
 */
export function signToken(payload) {
  if (!JWT_SECRET) {
    throw new Error('JWT_SECRET is not defined in environment variables');
  }
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

/**
 * Verify and decode a JWT. Returns decoded payload or null.
 */
export function verifyToken(token) {
  if (!JWT_SECRET) return null;
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

/**
 * Extract the JWT token from: 1) cookies  2) Authorization header.
 * Works with Next.js App Router request objects.
 */
export function extractToken(request) {
  // 1. Try cookie
  const cookieToken = request.cookies?.get(COOKIE_NAME)?.value;
  if (cookieToken) return cookieToken;

  // 2. Try Authorization header
  const authHeader = request.headers?.get?.('authorization') || request.headers?.get?.('Authorization');
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }

  return null;
}

/**
 * Full auth check: extract token → verify → return decoded user or null.
 */
export function authenticateRequest(request) {
  const token = extractToken(request);
  if (!token) return null;
  return verifyToken(token);
}

/**
 * Create an HTTP-only cookie header value for the JWT.
 */
export function buildCookieHeader(token) {
  const maxAge = parseDurationToSeconds(JWT_EXPIRES_IN);
  const isProduction = process.env.NODE_ENV === 'production';
  const parts = [
    `${COOKIE_NAME}=${token}`,
    `HttpOnly`,
    `Path=/`,
    `SameSite=Strict`,
    `Max-Age=${maxAge}`,
  ];
  if (isProduction) parts.push('Secure');
  return parts.join('; ');
}

/**
 * Create a cookie header that clears/expires the auth cookie.
 */
export function buildClearCookieHeader() {
  return `${COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Strict; Max-Age=0`;
}

/**
 * Check if authenticated user has admin role.
 * @param {Object} user - Decoded JWT payload from authenticateRequest()
 * @returns {boolean} - True if user exists and has admin role
 */
export function isAdmin(user) {
  return user && user.role === 'admin';
}

/**
 * Get the cookie name (exported for middleware use).
 */
export { COOKIE_NAME };
