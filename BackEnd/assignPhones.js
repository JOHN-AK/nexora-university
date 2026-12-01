import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Student from './src/models/Student.js';
import Faculty from './src/models/Faculty.js';

dotenv.config();

/**
 * Update all existing Students and Faculty with realistic Indian phone numbers (+91 ...)
 */
const assignIndianPhoneNumbers = async () => {
  try {
    console.log('🔗 Connecting to MongoDB...');
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    await mongoose.connect(mongoUri, { dbName: 'ccms' });
    console.log('✅ Connected to MongoDB');

    const indianPrefixes = ['+91 98', '+91 97', '+91 94', '+91 91', '+91 93', '+91 99', '+91 88', '+91 70'];

    // Update Students
    const students = await Student.find({});
    console.log(`📱 Updating phone numbers for ${students.length} students...`);
    for (const student of students) {
      const prefix = indianPrefixes[Math.floor(Math.random() * indianPrefixes.length)];
      const randomSuffix = Math.floor(10000000 + Math.random() * 90000000); // 8 digits
      student.phone = `${prefix} ${randomSuffix.toString().slice(0, 4)} ${randomSuffix.toString().slice(4)}`;
      await student.save();
    }

    // Update Faculty
    const facultyList = await Faculty.find({});
    console.log(`📱 Updating phone numbers for ${facultyList.length} faculty members...`);
    for (const faculty of facultyList) {
      const prefix = indianPrefixes[Math.floor(Math.random() * indianPrefixes.length)];
      const randomSuffix = Math.floor(10000000 + Math.random() * 90000000);
      faculty.phone = `${prefix} ${randomSuffix.toString().slice(0, 4)} ${randomSuffix.toString().slice(4)}`;
      await faculty.save();
    }

    console.log('✅ Successfully updated all student and faculty phone numbers to Indian mobile numbers (+91 ...)!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Failed to assign phone numbers:', error);
    process.exit(1);
  }
};

assignIndianPhoneNumbers();
