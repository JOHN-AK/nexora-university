import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Subject from './src/models/Subject.js';
import StudentSubjectEnrollment from './src/models/StudentSubjectEnrollment.js';

dotenv.config();

const verifyDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, { dbName: 'mini_project' });

    const totalSubjects = await Subject.countDocuments({});
    console.log('Total Subjects:', totalSubjects);

    for (let s = 1; s <= 8; s++) {
      const count = await Subject.countDocuments({ semester: s });
      console.log(`Semester ${s} Count:`, count);
    }

    const peGroups = ['PE1', 'PE2', 'PE3', 'PE4', 'PE5', 'PE6'];
    for (const g of peGroups) {
      const count = await Subject.countDocuments({ electiveGroup: g });
      console.log(`Elective Group ${g} Count:`, count);
    }

    const dupCodes = await Subject.aggregate([
      { $group: { _id: '$subjectCode', count: { $sum: 1 } } },
      { $match: { count: { $gt: 1 } } }
    ]);
    console.log('Duplicate Subject Codes:', dupCodes.length);

    const dupEnrollments = await StudentSubjectEnrollment.aggregate([
      { $group: { _id: { student: '$student', semester: '$semester' }, count: { $sum: 1 } } },
      { $match: { count: { $gt: 1 } } }
    ]);
    console.log('Duplicate Student Semester Enrollments:', dupEnrollments.length);

    process.exit(0);
  } catch (error) {
    console.error('Verification failed:', error);
    process.exit(1);
  }
};

verifyDatabase();
