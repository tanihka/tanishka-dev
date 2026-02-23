import mongoose from 'mongoose';

const MONGODB_URI = 'mongodb://localhost:27017/portfolio';

const ProjectSchema = new mongoose.Schema({
  title: String,
  problem: String,
  solution: String,
  techStack: [String],
  githubLink: String,
  createdAt: { type: Date, default: Date.now },
});

const Project = mongoose.model('Project', ProjectSchema);

const projects = [
  {
    title: 'LoginAuth',
    problem:
      'User authentication systems often have security vulnerabilities — weak password storage, missing access control, and insecure token management that expose applications to common attacks.',
    solution:
      'Built a Node.js and Express-based authentication system with JWT for fortified login, registration, and password change APIs. Enhanced data security with bcrypt for robust password hashing, ensuring strict access control across all endpoints.',
    techStack: ['Node.js', 'Express.js', 'MongoDB', 'JWT', 'bcrypt'],
    githubLink: 'https://github.com/taanishkag078/LoginAuth',
  },
  {
    title: 'Pleasing Beauty',
    problem:
      'Multi-vendor beauty platforms require complex role-based access — separate dashboards for users, providers, and admins — along with secure authentication and scalable file handling.',
    solution:
      'Created a MERN-based multi-vendor beauty platform with separate dashboards for users, providers, and admins. Implemented robust authentication using bcrypt, JWT, and cookies for secure access control. Augmented user experience with Multer for file uploads, following MVC principles for scalability and maintainability.',
    techStack: ['MongoDB', 'Express.js', 'React', 'Node.js', 'JWT', 'Multer'],
    githubLink: 'https://github.com/taanishkag078/PleasingBeauty',
  },
  {
    title: 'Expense Tracker App',
    problem:
      'Tracking daily expenses manually is error-prone and unstructured. Users need a reliable backend that supports full CRUD operations with clean API design for seamless task management.',
    solution:
      'Built a resilient backend using Node.js, Express.js, and MongoDB. Facilitated comprehensive CRUD operations for seamless expense management. Followed RESTful principles and MVC design patterns for clean architecture and long-term maintainability.',
    techStack: ['Node.js', 'Express.js', 'MongoDB', 'REST APIs'],
    githubLink: 'https://github.com/taanishkag078/ExpenseTracker',
  },
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Remove existing projects to avoid duplicates
    await Project.deleteMany({});
    console.log('Cleared existing projects');

    const result = await Project.insertMany(projects);
    console.log(`Seeded ${result.length} projects successfully`);

    for (const p of result) {
      console.log(`  - ${p.title}`);
    }
  } catch (err) {
    console.error('Seed error:', err.message);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected');
  }
}

seed();
