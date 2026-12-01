import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Department from './src/models/Department.js';
import Course from './src/models/Course.js';
import Subject from './src/models/Subject.js';

dotenv.config();

/**
 * Register Semester 5 Subjects for CSE (Cyber Security)
 * Idempotent registration script
 */
const registerSemester5Subjects = async () => {
  try {
    console.log('🔗 Connecting to MongoDB...');
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    await mongoose.connect(mongoUri, { dbName: 'mini_project' });
    console.log('✅ Connected to MongoDB');

    // 1. Find or create CSE Department
    let cseDept = await Department.findOne({ departmentCode: 'CSE' });
    if (!cseDept) {
      console.log('📁 Creating CSE Department...');
      cseDept = await Department.create({
        departmentCode: 'CSE',
        name: 'CSE – Cyber Security',
        description: 'Department of Computer Science and Engineering (Cyber Security)',
      });
    }
    console.log(`📁 Found/Created Department: ${cseDept.name} (${cseDept._id})`);

    // 2. Find or create BTECH Course
    let btechCourse = await Course.findOne({ courseCode: 'BTECH' });
    if (!btechCourse) {
      console.log('📚 Creating BTECH Course...');
      btechCourse = await Course.create({
        courseCode: 'BTECH',
        name: 'B.Tech in Computer Science and Engineering (Cyber Security)',
        department: cseDept._id,
        duration: { years: 4, semesters: 8 },
      });
    }
    console.log(`📚 Found/Created Course: ${btechCourse.name} (${btechCourse._id})`);

    // 3. Official 7 Subjects List
    const subjectsToRegister = [
      { subjectCode: '01CC0502', name: 'WAS', subjectType: 'Mandatory', semester: 5 },
      { subjectCode: '01CC0501', name: 'AWT', subjectType: 'Mandatory', semester: 5 },
      { subjectCode: '01CE1503', name: 'DAA', subjectType: 'Mandatory', semester: 5 },
      { subjectCode: '01CR0503', name: 'Q&LA - 3', subjectType: 'Mandatory', semester: 5 },
      { subjectCode: '01CC0503', name: 'NSC', subjectType: 'Mandatory', semester: 5 },
      { subjectCode: '01CC0508', name: 'IAM', subjectType: 'Elective', semester: 5 },
      { subjectCode: '01CC0505', name: 'CCS', subjectType: 'Elective', semester: 5 },
    ];

    console.log('📝 Registering/Verifying Semester 5 Cyber Security subjects...');

    for (const subData of subjectsToRegister) {
      const existing = await Subject.findOne({ subjectCode: subData.subjectCode });
      if (existing) {
        console.log(`ℹ️  Subject ${subData.subjectCode} (${subData.name}) already exists. Updating/verifying association...`);
        existing.name = subData.name;
        existing.department = cseDept._id;
        existing.course = btechCourse._id;
        existing.semester = subData.semester;
        existing.subjectType = subData.subjectType;
        existing.isActive = true;
        await existing.save();
      } else {
        await Subject.create({
          subjectCode: subData.subjectCode,
          name: subData.name,
          department: cseDept._id,
          course: btechCourse._id,
          semester: subData.semester,
          subjectType: subData.subjectType,
          isActive: true,
        });
        console.log(`✅ Created Subject: ${subData.subjectCode} - ${subData.name} (${subData.subjectType})`);
      }
    }

    // 4. Verify count & records
    const registered = await Subject.find({ semester: 5, department: cseDept._id }).sort({ subjectCode: 1 });
    console.log(`\n🎉 Verification Complete: Found ${registered.length} Semester 5 subjects in database:`);
    registered.forEach(s => {
      console.log(`   - [${s.subjectCode}] ${s.name} | Type: ${s.subjectType} | Semester: ${s.semester}`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Registration failed:', error);
    process.exit(1);
  }
};

registerSemester5Subjects();
