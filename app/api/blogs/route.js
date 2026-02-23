import dbConnect from '@/lib/mongodb';
import Blog from '@/models/Blog';
import { NextResponse } from 'next/server';
import { authenticateRequest, isAdmin } from '@/lib/auth';

export async function GET() {
  try {
    await dbConnect();
    const blogs = await Blog.find({}).sort({ createdAt: -1 }).lean();
    return NextResponse.json(blogs);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  // Auth required for creating blogs
  const user = authenticateRequest(request);
  if (!user || !isAdmin(user)) {
    return NextResponse.json({ error: 'Admin authentication required' }, { status: 401 });
  }

  try {
    await dbConnect();
    const body = await request.json();

    // Validate required fields
    if (!body.title || typeof body.title !== 'string' || !body.title.trim()) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }
    if (!body.content || typeof body.content !== 'string' || !body.content.trim()) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 });
    }

    // Generate slug and handle duplicates
    let slug = body.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const existing = await Blog.findOne({ slug });
    if (existing) {
      slug = `${slug}-${Date.now()}`;
    }

    const blogData = {
      title: body.title.trim(),
      content: body.content.trim(),
      slug,
    };
    if (body.mediumUrl) {
      blogData.mediumUrl = body.mediumUrl.trim();
    }
    if (Array.isArray(body.tags)) {
      blogData.tags = body.tags.map((t) => t.trim()).filter(Boolean);
    }

    const blog = await Blog.create(blogData);

    return NextResponse.json(blog, { status: 201 });
  } catch (error) {
    // Mongoose validation error
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return NextResponse.json({ error: messages.join(', ') }, { status: 400 });
    }
    // Duplicate key error
    if (error.code === 11000) {
      return NextResponse.json({ error: 'A blog with this title already exists' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Server error creating blog' }, { status: 500 });
  }
}
