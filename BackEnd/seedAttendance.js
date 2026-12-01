import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Department from './src/models/Department.js';
import Course from './src/models/Course.js';
import Student from './src/models/Student.js';
import Faculty from './src/models/Faculty.js';
import Attendance from './src/models/Attendance.js';

dotenv.config();

/**
 * Seed Sample Daily Attendance Records for Students across Courses
 */
const seedAttendance = async () => {
  try {
    console.log('🔗 Connecting to MongoDB...');
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    await mongoose.connect(mongoUri, { dbName: 'ccms' });
    console.log('✅ Connected to MongoDB');

    const courses = await Course.find({});
    const students = await Student.find({});
    const facultyList = await Faculty.find({});

    if (courses.length === 0 || students.length === 0 || facultyList.length === 0) {
      console.log('❌ Courses, students, or faculty not found. Please run main seed scripts first.');
      process.exit(1);
    }

    console.log(`📁 Found ${students.length} students across ${courses.length} courses. Generating daily attendance records...`);

    let createdCount = 0;
    const statuses = ['present', 'present', 'present', 'present', 'late', 'absent']; // Weighted towards present

    // Generate attendance for the last 5 days
    const today = new Date();
    const dates = [];
    for (let d = 0; d < 5; d++) {
      const dateObj = new Date(today);
      dateObj.setDate(today.getDate() - d);
      dateObj.setHours(0, 0, 0, 0);
      dates.push(dateObj);
    }

    for (const student of students) {
      // Find matching course for this student
      const course = courses.find(c => c.department.toString() === student.department.toString()) || courses[0];
      const faculty = facultyList.find(f => f.department.toString() === student.department.toString()) || facultyList[0];

      for (const date of dates) {
        const existing = await Attendance.findOne({ student: student._id, course: course._id, date });
        if (!existing) {
          const status = statuses[Math.floor(Math.random() * statuses.length)];
          const remarks = status === 'absent' ? 'Unexcused absence' : (status === 'late' ? 'Arrived 15 mins late' : 'On time');

          await Attendance.create({
            student: student._id,
            course: course._id,
            faculty: faculty._id,
            date,
            status,
            remarks,
          });
          createdCount++;
        }
      }
    }

    console.log(`\n🎉 Attendance Seeding Complete! Created ${createdCount} attendance records.`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Attendance seeding failed:', error);
    process.exit(1);
  }
};

seedAttendance();
