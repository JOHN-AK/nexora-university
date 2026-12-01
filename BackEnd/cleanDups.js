import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Subject from './src/models/Subject.js';

dotenv.config();

const cleanDups = async () => {
  await mongoose.connect(process.env.MONGODB_URI, { dbName: 'mini_project' });
  const result = await Subject.deleteMany({ subjectCode: null });
  console.log('Deleted null subjectCode count:', result.deletedCount);
  const total = await Subject.countDocuments({});
  console.log('Total subjects now:', total);
  process.exit(0);
};

cleanDups();
