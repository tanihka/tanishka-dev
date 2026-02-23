import Link from 'next/link';
import { notFound } from 'next/navigation';
import styles from './blogPost.module.css';
import dbConnect from '@/lib/mongodb';
import Blog from '@/models/Blog';

export const dynamic = 'force-dynamic';

async function getBlogBySlug(slug) {
  try {
    await dbConnect();
    const blog = await Blog.findOne({ slug }).lean();
    if (!blog) return null;
    return JSON.parse(JSON.stringify(blog));
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug);

  if (!blog) {
    return { title: 'Post Not Found' };
  }

  const description = blog.content
    ? blog.content.substring(0, 150).replace(/\n/g, ' ').trim() + '...'
    : '';

  return {
    title: `${blog.title} | Tanishka`,
    description,
    openGraph: {
      title: blog.title,
      description,
      type: 'article',
      publishedTime: blog.createdAt,
      authors: ['Tanishka Gupta'],
      tags: blog.tags || [],
    },
  };
}

export default async function BlogPost({ params }) {
  const { slug } = await params;

  if (!slug) {
    notFound();
  }

  const blog = await getBlogBySlug(slug);

  if (!blog) {
    notFound();
  }

  return (
    <article className={styles.article}>
      <Link href="/blog" className={styles.backLink}>
        ← Back to Blog
      </Link>
      <h1 className={styles.title}>{blog.title}</h1>
      <time className={styles.date}>
        {new Date(blog.createdAt).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })}
      </time>
      {blog.tags && blog.tags.length > 0 && (
        <div className={styles.tags}>
          {blog.tags.map((tag) => (
            <span key={tag} className={styles.tag}>{tag}</span>
          ))}
        </div>
      )}
      <div
        className={styles.content}
        dangerouslySetInnerHTML={{ __html: blog.content.replace(/\n/g, '<br/>') }}
      />
      {blog.mediumUrl && (
        <a
          href={blog.mediumUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.mediumCta}
        >
          Read full article on Medium →
        </a>
      )}
    </article>
  );
}
