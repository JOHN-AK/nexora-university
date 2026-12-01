import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Subject from './src/models/Subject.js';

dotenv.config();

const findDups = async () => {
  await mongoose.connect(process.env.MONGODB_URI, { dbName: 'mini_project' });
  const dups = await Subject.aggregate([
    { $group: { _id: '$subjectCode', count: { $sum: 1 }, docs: { $push: { id: '$_id', name: '$name', sem: '$semester' } } } },
    { $match: { count: { $gt: 1 } } }
  ]);
  console.log('Dups:', JSON.stringify(dups, null, 2));
  process.exit(0);
};

findDups();
