import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import Project from './models/Project.js';
import User from './models/User.js';
import projects from './data/projects.js';

async function seed() {
  await connectDB(process.env.MONGO_URI);

  await Project.deleteMany({});
  await Project.insertMany(projects);
  console.log(`Inserted ${projects.length} sample projects`);

  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
  if (ADMIN_EMAIL && ADMIN_PASSWORD) {
    const existing = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });
    if (existing) {
      console.log(`Admin ${ADMIN_EMAIL} already exists, left unchanged`);
    } else {
      await User.create({ name: ADMIN_NAME || 'Admin', email: ADMIN_EMAIL, password: ADMIN_PASSWORD, role: 'admin' });
      console.log(`Created admin ${ADMIN_EMAIL}`);
    }
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
