/**
 * Seed initial admin user into database
 * Usage: node scripts/seedAdmin.js
 *
 * This script reads ADMIN_EMAIL and ADMIN_PASSWORD from .env.local
 * Creates an admin account with hashed password in the database
 * Prevents duplicate admin creation (unique email constraint)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import Admin from '../models/Admin.js';
import dbConnect from '../lib/mongodb.js';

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

const seedAdmin = async () => {
  try {
    await dbConnect();

    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      console.error('❌ Error: ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env.local');
      process.exit(1);
    }

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ email: adminEmail.toLowerCase() });

    if (existingAdmin) {
      console.log(`ℹ️  Admin already exists: ${adminEmail}`);
      process.exit(0);
    }

    // Create admin with hashed password
    const admin = new Admin({
      name: 'Tanishka',
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
    });

    await admin.save();

    console.log(`✅ Admin account created successfully!`);
    console.log(`   Email: ${adminEmail}`);
    console.log(`   Role: admin`);
    console.log(`   Password will be hashed in database`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding admin:', error.message);
    process.exit(1);
  }
};

seedAdmin();
