import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Load .env.local manually
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.resolve(__dirname, '../.env.local');

if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  envContent.split('\n').forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...valueParts] = trimmed.split('=');
      const value = valueParts.join('=');
      if (key && value) {
        process.env[key.trim()] = value.trim();
      }
    }
  });
}

const ProjectSchema = new mongoose.Schema({
  title: String,
  problem: String,
  solution: String,
  techStack: [String],
  githubLink: String,
  liveLink: String,
  image: String,
  featured: Boolean,
  createdAt: { type: Date, default: Date.now },
});

async function seed() {
  try {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      throw new Error('MONGODB_URI not found in .env.local');
    }

    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB Atlas');

    const Project = mongoose.model('Project', ProjectSchema);

    const projects = [
      {
        title: 'LoginAuth - JWT Authentication System',
        problem: 'Secure admin authentication needed for portfolio management with best practices',
        solution: 'Implemented JWT-based authentication with bcrypt password hashing, HTTP-only cookies, and role-based access control',
        techStack: ['Next.js', 'Node.js', 'MongoDB', 'Bcrypt', 'JWT', 'Express'],
        githubLink: 'https://github.com/tanihka/tanishka-dev',
        liveLink: 'https://tanishka.dev',
        featured: true,
        createdAt: new Date('2026-02-23')
      },
      {
        title: 'Pleasing Beauty - Multi-vendor Marketplace',
        problem: 'Need for scalable multi-vendor beauty product marketplace with inventory and order management',
        solution: 'Built full-stack MERN platform with vendor dashboard, product management, and integrated payment gateway',
        techStack: ['React', 'Express', 'MongoDB', 'Node.js', 'Redux', 'Stripe'],
        githubLink: 'https://github.com/tanihka/pleasing-beauty',
        liveLink: 'https://pleasing-beauty.com',
        featured: true,
        createdAt: new Date('2024-06-15')
      },
      {
        title: 'Expense Tracker - Personal Finance App',
        problem: 'Users need a simple way to track daily expenses and manage budgets',
        solution: 'Developed Node.js/Express backend with MongoDB for expense tracking, category management, and analytics',
        techStack: ['Node.js', 'Express', 'MongoDB', 'JWT', 'REST API'],
        githubLink: 'https://github.com/tanihka/expense-tracker',
        liveLink: 'https://expense-tracker-app.com',
        featured: false,
        createdAt: new Date('2024-03-10')
      }
    ];

    for (const project of projects) {
      const exists = await Project.findOne({ title: project.title });
      if (exists) {
        console.log(`📝 Project exists: ${project.title}`);
        // Optionally update existing project
        Object.assign(exists, project);
        await exists.save();
        console.log(`✅ Project updated: ${project.title}`);
      } else {
        await Project.create(project);
        console.log(`✅ Project created: ${project.title}`);
      }
    }

    console.log('');
    console.log('✅ Projects seeding completed!');
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
  }
}

seed();
