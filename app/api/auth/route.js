import { NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/auth';

/**
 * GET /api/auth
 * Check current authentication status via cookie / bearer token.
 * Returns { authenticated: true, user } or { authenticated: false }.
 */
export async function GET(request) {
  const user = authenticateRequest(request);
  if (user) {
    return NextResponse.json({ authenticated: true, user: { email: user.email, role: user.role } });
  }
  return NextResponse.json({ authenticated: false }, { status: 401 });
}
