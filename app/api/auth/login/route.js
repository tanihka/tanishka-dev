import { NextResponse } from 'next/server';
import { signToken, buildCookieHeader } from '@/lib/auth';
import Admin from '@/models/Admin';
import dbConnect from '@/lib/mongodb';

/**
 * POST /api/auth/login
 * Authenticates admin user from database using bcrypt password verification
 * Returns JWT in HTTP-only cookie upon successful authentication
 */
export async function POST(request) {
  try {
    await dbConnect();

    const body = await request.json();
    const { email, password } = body;

    // Validate input presence
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Find admin by email (include password field for comparison)
    const admin = await Admin.findOne({ email: email.toLowerCase() }).select('+password');

    // Generic error message (don't reveal if email exists or not)
    if (!admin) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Compare password using bcrypt
    const isPasswordValid = await admin.comparePassword(password);

    if (!isPasswordValid) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Generate JWT with admin userId and role
    const token = signToken({ 
      userId: admin._id.toString(), 
      email: admin.email, 
      role: admin.role 
    });

    // Build response with HTTP-only cookie
    const response = NextResponse.json(
      { success: true, message: 'Login successful' },
      { status: 200 }
    );

    response.headers.set('Set-Cookie', buildCookieHeader(token));

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 }
    );
  }
}
