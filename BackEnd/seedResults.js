import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Department from './src/models/Department.js';
import Course from './src/models/Course.js';
import Student from './src/models/Student.js';
import Examination from './src/models/Examination.js';
import Result from './src/models/Result.js';

dotenv.config();

/**
 * Seed Sample Examination Results for All Students & Examinations
 */
const seedResults = async () => {
  try {
    console.log('🔗 Connecting to MongoDB...');
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    await mongoose.connect(mongoUri, { dbName: 'ccms' });
    console.log('✅ Connected to MongoDB');

    const departments = await Department.find({});
    const courses = await Course.find({});
    const students = await Student.find({});
    const examinations = await Examination.find({});

    if (departments.length === 0 || students.length === 0 || examinations.length === 0) {
      console.log('❌ Departments, students, or examinations not found. Please run previous seed scripts first.');
      process.exit(1);
    }

    console.log(`📁 Found ${students.length} students and ${examinations.length} examinations. Generating grades & results...`);

    let createdCount = 0;

    for (const student of students) {
      // Find examinations matching this student's course/department
      const deptExams = examinations.filter(e => e.department.toString() === student.department.toString());

      for (const exam of deptExams) {
        // Check if result already exists
        const existingResult = await Result.findOne({ examination: exam._id, student: student._id });
        if (!existingResult) {
          // Generate a realistic score (between 65% and 95% of maxMarks)
          const percentage = 0.65 + (Math.random() * 0.30);
          const obtainedMarks = Math.round(exam.maxMarks * percentage);
          const passing = exam.passingMarks;

          const percentageCalc = (obtainedMarks / exam.maxMarks) * 100;
          let grade = 'D';
          let status = obtainedMarks >= passing ? 'pass' : 'fail';
          if (status === 'pass') {
            if (percentageCalc >= 90) grade = 'A+';
            else if (percentageCalc >= 80) grade = 'A';
            else if (percentageCalc >= 70) grade = 'B';
            else if (percentageCalc >= 60) grade = 'C';
            else grade = 'D';
          } else {
            grade = 'F';
          }

          await Result.create({
            examination: exam._id,
            student: student._id,
            course: student.course,
            obtainedMarks,
            maxMarks: exam.maxMarks,
            grade,
            status,
            remarks: status === 'pass' ? 'Satisfactory performance' : 'Needs improvement',
            publishedAt: new Date(),
          });
          createdCount++;
        }
      }
    }

    // Ensure all examinations are marked published so students can view them in their portal
    await Examination.updateMany({}, { $set: { isPublished: true, resultsPublished: true } });

    console.log(`\n🎉 Result Seeding Complete! Created ${createdCount} examination result records and published all exams.`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Result seeding failed:', error);
    process.exit(1);
  }
};

seedResults();
