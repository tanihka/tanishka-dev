import Link from 'next/link';
import styles from './blog.module.css';
import dbConnect from '@/lib/mongodb';
import Blog from '@/models/Blog';

export const metadata = {
  title: 'Blog | Tanishka',
  description: 'Thoughts on backend development, system design, and engineering.',
};

export const dynamic = 'force-dynamic';

async function getBlogs() {
  await dbConnect();
  const blogs = await Blog.find({}).sort({ createdAt: -1 }).lean();
  return JSON.parse(JSON.stringify(blogs));
}

export default async function BlogList() {
  const blogs = await getBlogs();

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Blog</h1>
      <p className={styles.subtitle}>
        Writing about backend development, system design, and lessons learned.
      </p>

      {blogs.length === 0 ? (
        <p className={styles.empty}>No blog posts yet. Check back soon.</p>
      ) : (
        <div className={styles.list}>
          {blogs.map((blog) =>
            blog.mediumUrl ? (
              <a
                key={blog._id}
                href={blog.mediumUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.blogItem}
              >
                <div className={styles.blogHeader}>
                  <h2 className={styles.blogTitle}>{blog.title}</h2>
                  <span className={styles.mediumBadge}>Medium</span>
                </div>
                <p className={styles.blogExcerpt}>
                  {blog.content
                    ? blog.content.length > 160
                      ? blog.content.substring(0, 160) + '...'
                      : blog.content
                    : blog.mediumUrl
                    ? 'Read on Medium →'
                    : 'No content available'}
                </p>
                <time className={styles.blogDate}>
                  {new Date(blog.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </time>
              </a>
            ) : (
              <Link
                key={blog._id}
                href={`/blog/${blog.slug}`}
                className={styles.blogItem}
              >
                <h2 className={styles.blogTitle}>{blog.title}</h2>
                <time className={styles.blogDate}>
                  {new Date(blog.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </time>
              </Link>
            )
          )}
        </div>
      )}
    </div>
  );
}
