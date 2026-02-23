const mongoose = require('mongoose');

const BlogSchema = new mongoose.Schema({
  title: String,
  content: String,
  slug: { type: String, unique: true },
  mediumUrl: { type: String, default: null },
  createdAt: { type: Date, default: Date.now },
});

const blogs = [
  {
    title: 'Understanding the Basics: Authentication vs. Authorization',
    slug: 'understanding-the-basics-authentication-vs-authorization',
    mediumUrl: 'https://medium.com/@taanishkag078/understanding-the-basics-authentication-vs-authorization-a047820aebab',
    createdAt: new Date('2024-09-27'),
    content:
      'Ever wondered how an app knows who you are and what you can access? Authentication verifies your identity — like a bouncer checking your ID at the door. Authorization decides what you can do once you\'re inside — like whether you can enter the VIP section. This post breaks down the difference between the two with real-world analogies, covers common methods (OAuth, biometrics, RBAC), and sets the stage for Part 2 on JWT implementation.',
  },
  {
    title: 'The Power of JWT: Implementation and Behind-the-Scenes Magic',
    slug: 'the-power-of-jwt-implementation-and-behind-the-scenes-magic',
    mediumUrl: 'https://medium.com/@taanishkag078/the-power-of-jwt-implementation-and-behind-the-scenes-magic-b90d0fe86690',
    createdAt: new Date('2024-09-27'),
    content:
      'A deep dive into JSON Web Tokens — what they are, why they\'re the go-to for stateless authentication, and how they work under the hood. Covers the three parts of a JWT (Header, Payload, Signature), the step-by-step flow from login to token verification, and production best practices like short-lived tokens, refresh tokens, HTTPS-only transmission, and role-based access control.',
  },
  {
    title: 'Understanding Caching in the Backend: A Deep Dive',
    slug: 'understanding-caching-in-the-backend-a-deep-dive',
    mediumUrl: 'https://medium.com/@taanishkag078/understanding-caching-in-the-backend-a-deep-dive-how-it-works-and-why-it-matters-018357cc54b2',
    createdAt: new Date('2024-09-04'),
    content:
      'Caching is one of the most effective strategies for boosting backend performance. This article explains what caching is, why it matters, and walks through the full lifecycle — from cache hits and misses to TTL-based expiry. Includes a hands-on example of setting up Redis caching in a Node.js/Express app with middleware, along with a detailed workflow breakdown of how requests flow through the cache layer.',
  },
];

async function seed() {
  try {
    await mongoose.connect('mongodb://localhost:27017/portfolio');
    console.log('Connected to MongoDB');

    const Blog = mongoose.model('Blog', BlogSchema);

    for (const blogData of blogs) {
      const existing = await Blog.findOne({ slug: blogData.slug });
      if (existing) {
        existing.title = blogData.title;
        existing.content = blogData.content;
        existing.mediumUrl = blogData.mediumUrl;
        await existing.save();
        console.log('Updated:', blogData.title);
      } else {
        await Blog.create(blogData);
        console.log('Created:', blogData.title);
      }
    }

    console.log('\nAll 3 Medium blog posts seeded!');
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await mongoose.disconnect();
  }
}

seed();
