import { NextResponse } from 'next/server';
import { buildClearCookieHeader } from '@/lib/auth';

/**
 * POST /api/auth/logout
 * Clears the auth cookie and returns success.
 */
export async function POST() {
  const response = NextResponse.json(
    { success: true, message: 'Logged out successfully' },
    { status: 200 }
  );

  response.headers.set('Set-Cookie', buildClearCookieHeader());

  return response;
}
