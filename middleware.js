import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const COOKIE_NAME = 'admin_token';

// Routes that require authentication (server-side redirect)
const PROTECTED_PATHS = ['/admin'];

/**
 * Next.js Edge Middleware — runs BEFORE every matched request.
 * Protects /admin by verifying the JWT from cookie or Authorization header.
 * Redirects unauthenticated users to /login.
 */
export async function middleware(request) {
  const { pathname } = request.nextUrl;

  // Only protect specified paths
  const isProtected = PROTECTED_PATHS.some(
    (p) => pathname === p || pathname.startsWith(p + '/')
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  // Extract token from cookie or Authorization header
  let token = request.cookies.get(COOKIE_NAME)?.value;

  if (!token) {
    const authHeader = request.headers.get('authorization');
    if (authHeader?.startsWith('Bearer ')) {
      token = authHeader.slice(7);
    }
  }

  if (!token) {
    return redirectToLogin(request);
  }

  // Verify token using jose (Edge-compatible)
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    await jwtVerify(token, secret);
    return NextResponse.next();
  } catch {
    // Token invalid or expired — clear cookie and redirect
    const response = redirectToLogin(request);
    response.cookies.set(COOKIE_NAME, '', { maxAge: 0, path: '/' });
    return response;
  }
}

function redirectToLogin(request) {
  const loginUrl = new URL('/login', request.url);
  loginUrl.searchParams.set('from', request.nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
}

/**
 * Matcher: only run middleware on /admin routes.
 * Excludes API routes, static files, and public assets.
 */
export const config = {
  matcher: ['/admin/:path*'],
};
