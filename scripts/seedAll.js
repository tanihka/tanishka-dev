import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);

async function runAllSeeds() {
  try {
    console.log('');
    console.log('╔════════════════════════════════════════════════════════╗');
    console.log('║        🌱 SEEDING ALL DATA TO MONGODB ATLAS            ║');
    console.log('╚════════════════════════════════════════════════════════╝');
    console.log('');

    // 1. Seed Admin
    console.log('1️⃣  Seeding Admin Account...');
    console.log('─────────────────────────────────────────');
    try {
      await execPromise('node scripts/seedAdmin.js');
    } catch (err) {
      console.log('   (Admin may already exist - skipping)');
    }

    // 2. Seed Blogs
    console.log('');
    console.log('2️⃣  Seeding Blogs...');
    console.log('─────────────────────────────────────────');
    await execPromise('node scripts/seed-blog.js');

    // 3. Seed Projects
    console.log('');
    console.log('3️⃣  Seeding Projects...');
    console.log('─────────────────────────────────────────');
    await execPromise('node scripts/seed-projects.js');

    console.log('');
    console.log('╔════════════════════════════════════════════════════════╗');
    console.log('║     ✅ ALL DATA SEEDED SUCCESSFULLY!                   ║');
    console.log('╚════════════════════════════════════════════════════════╝');
    console.log('');
    console.log('📊 Data Summary:');
    console.log('   ✓ 1 Admin Account');
    console.log('   ✓ 4 Blog Posts');
    console.log('   ✓ 3 Projects');
    console.log('');
    console.log('🗄️  Database: portfolioDB');
    console.log('📍 Location: MongoDB Atlas (Cloud)');
    console.log('');

    process.exit(0);
  } catch (err) {
    console.error('');
    console.error('❌ Error during seeding:', err.message);
    console.error('');
    process.exit(1);
  }
}

runAllSeeds();
