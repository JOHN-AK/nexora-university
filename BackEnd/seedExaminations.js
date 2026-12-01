import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Department from './src/models/Department.js';
import Course from './src/models/Course.js';
import Subject from './src/models/Subject.js';
import Examination from './src/models/Examination.js';

dotenv.config();

/**
 * Seed Examinations for All 19 Departments
 * Creates Midterm and End-Term final examinations for semester 5 across all active departments and courses.
 */
const seedExaminations = async () => {
  try {
    console.log('🔗 Connecting to MongoDB...');
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    await mongoose.connect(mongoUri, { dbName: 'ccms' });
    console.log('✅ Connected to MongoDB');

    const departments = await Department.find({});
    const courses = await Course.find({});

    if (departments.length === 0 || courses.length === 0) {
      console.log('❌ No departments or courses found. Please run main seed first.');
      process.exit(1);
    }

    console.log(`📁 Found ${departments.length} departments. Scheduling examinations...`);

    let createdCount = 0;

    for (const dept of departments) {
      const course = courses.find(c => c.department.toString() === dept._id.toString());
      if (!course) continue;

      // Find subjects for this department/course, or create a default exam if none exist
      const subjects = await Subject.find({ department: dept._id, course: course._id, semester: 5 });

      const targetSubjects = subjects.length > 0 ? subjects : [
        { _id: new mongoose.Types.ObjectId(), name: `${dept.name} Core I`, subjectCode: `${dept.departmentCode}501` }
      ];

      for (const subj of targetSubjects) {
        // Create Midterm Exam
        const midExamName = `${dept.departmentCode} Midterm - ${subj.name}`;
        const existingMid = await Examination.findOne({ examName: midExamName, course: course._id });
        if (!existingMid) {
          await Examination.create({
            examName: midExamName,
            examType: 'midterm',
            course: course._id,
            department: dept._id,
            subject: subj._id,
            semester: 5,
            examDate: new Date('2026-12-15T09:00:00.000Z'),
            startTime: '09:00',
            endTime: '11:00',
            reportingTime: '08:30',
            duration: 120,
            location: `Main Block - Hall ${dept.departmentCode}`,
            academicSession: '2026-2027',
            maxMarks: 50,
            passingMarks: 20,
            description: `Official Midterm Examination for ${dept.name}`,
            schedulePublished: true,
            resultsPublished: false,
            isPublished: true,
            isActive: true,
          });
          createdCount++;
        }

        // Create End-Term (Final) Exam
        const finalExamName = `${dept.departmentCode} End-Term ESE - ${subj.name}`;
        const existingFinal = await Examination.findOne({ examName: finalExamName, course: course._id });
        if (!existingFinal) {
          await Examination.create({
            examName: finalExamName,
            examType: 'final',
            course: course._id,
            department: dept._id,
            subject: subj._id,
            semester: 5,
            examDate: new Date('2027-01-10T10:00:00.000Z'),
            startTime: '10:00',
            endTime: '13:00',
            reportingTime: '09:30',
            duration: 180,
            location: `Examination Hall - Block B (${dept.departmentCode})`,
            academicSession: '2026-2027',
            maxMarks: 100,
            passingMarks: 40,
            description: `Official End-Term Semester Examination for ${dept.name}`,
            schedulePublished: true,
            resultsPublished: false,
            isPublished: true,
            isActive: true,
          });
          createdCount++;
        }
      }
      console.log(`   + Scheduled examinations for department: ${dept.name}`);
    }

    console.log(`\n🎉 Examination Seeding Complete! Created ${createdCount} new examinations across all departments.`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Examination seeding failed:', error);
    process.exit(1);
  }
};

seedExaminations();
