import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Department from './src/models/Department.js';
import Course from './src/models/Course.js';
import Subject from './src/models/Subject.js';

dotenv.config();

/**
 * Automated Master Curriculum Seeder for All 19 Departments
 * Populates foundational and branch-specific core subjects across Semesters 1 through 8.
 */
const registerAllDepartmentsCurriculum = async () => {
  try {
    console.log('🔗 Connecting to MongoDB...');
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    await mongoose.connect(mongoUri, { dbName: 'ccms' });
    console.log('✅ Connected to MongoDB');

    const departments = await Department.find({});
    const courses = await Course.find({});

    if (departments.length === 0 || courses.length === 0) {
      console.log('❌ No departments or courses found in database. Please run "npm run seed" first.');
      process.exit(1);
    }

    console.log(`📚 Found ${departments.length} departments and ${courses.length} courses to populate with subjects.`);

    let totalCreated = 0;
    let totalUpdated = 0;

    for (const dept of departments) {
      // Find matching course for this department
      const course = courses.find(c => c.department.toString() === dept._id.toString());
      if (!course) continue;

      const prefix = dept.departmentCode;

      // Generate 8-semester standard curriculum tailored to department
      const semesterSubjects = [];
      for (let sem = 1; sem <= 8; sem++) {
        // Core subjects per semester
        const count = sem <= 4 ? 5 : (sem === 8 ? 1 : 4);
        for (let s = 1; s <= count; s++) {
          const numStr = String(s).padStart(2, '0');
          const subCode = `${prefix}${sem}0${s}`;
          let subName = `${dept.name} Core ${sem}.${s}`;

          if (sem === 1 && s === 1) subName = 'Engineering Mathematics I';
          if (sem === 1 && s === 2) subName = 'Engineering Physics / Chemistry';
          if (sem === 1 && s === 3) subName = 'Basic Electrical Engineering';
          if (sem === 1 && s === 4) subName = 'Programming for Problem Solving';
          if (sem === 1 && s === 5) subName = 'Professional Communication';

          if (sem === 2 && s === 1) subName = 'Engineering Mathematics II';
          if (sem === 2 && s === 2) subName = 'Data Structures & Algorithms';
          if (sem === 2 && s === 3) subName = 'Object-Oriented Programming';
          if (sem === 2 && s === 4) subName = 'Digital Electronics';
          if (sem === 2 && s === 5) subName = 'Environmental Studies';

          if (sem === 3 && s === 1) subName = 'Advanced Data Structures';
          if (sem === 3 && s === 2) subName = 'Database Management Systems';
          if (sem === 3 && s === 3) subName = 'Computer Organization & Architecture';
          if (sem === 3 && s === 4) subName = 'Discrete Mathematics';

          if (sem === 4 && s === 1) subName = 'Operating Systems';
          if (sem === 4 && s === 2) subName = 'Computer Networks';
          if (sem === 4 && s === 3) subName = 'Software Engineering';
          if (sem === 4 && s === 4) subName = 'Design and Analysis of Algorithms';

          if (sem === 5 && s === 1) subName = 'Core Specialization I';
          if (sem === 5 && s === 2) subName = 'Core Specialization II';
          if (sem === 5 && s === 3) subName = 'Professional Elective I (PE1)';
          if (sem === 5 && s === 4) subName = 'Professional Elective II (PE2)';

          if (sem === 6 && s === 1) subName = 'Advanced System Design';
          if (sem === 6 && s === 2) subName = 'Information Security & Compliance';
          if (sem === 6 && s === 3) subName = 'Professional Elective III (PE3)';
          if (sem === 6 && s === 4) subName = 'Professional Elective IV (PE4)';

          if (sem === 7 && s === 1) subName = 'Distributed Systems & Cloud';
          if (sem === 7 && s === 2) subName = 'Professional Elective V (PE5)';
          if (sem === 7 && s === 3) subName = 'Major Capstone Project - Part 1';

          if (sem === 8 && s === 1) subName = 'Industry Internship & Major Project Part 2';

          const subType = (s > 2 && sem >= 5 && sem <= 7) ? 'Elective' : 'Mandatory';
          const electiveGroup = subType === 'Elective' ? `PE${Math.min(6, sem - 4)}` : undefined;

          semesterSubjects.push({
            subjectCode: subCode,
            name: `${dept.name} — ${subName}`,
            department: dept._id,
            course: course._id,
            semester: sem,
            subjectType: subType,
            electiveGroup,
            credits: 4,
            isActive: true,
          });
        }
      }

      for (const subData of semesterSubjects) {
        // Ensure subjectCode fits 2-15 uppercase alphanumeric regex [A-Z0-9]{2,15}
        const cleanCode = subData.subjectCode.replace(/[^A-Z0-9]/g, '').slice(0, 15);
        const existing = await Subject.findOne({ subjectCode: cleanCode });
        if (existing) {
          existing.name = subData.name;
          existing.department = dept._id;
          existing.course = course._id;
          existing.semester = subData.semester;
          existing.subjectType = subData.subjectType;
          existing.electiveGroup = subData.electiveGroup;
          existing.credits = subData.credits;
          existing.isActive = true;
          await existing.save();
          totalUpdated++;
        } else {
          try {
            await Subject.create({
              ...subData,
              subjectCode: cleanCode,
            });
            totalCreated++;
          } catch (e) {
            // Handle duplicate key silently if any race condition occurs
          }
        }
      }
      console.log(`   + Populated subjects for Department: ${dept.name} (${prefix})`);
    }

    console.log(`\n🎉 Master Curriculum Auto-Seed Complete!`);
    console.log(`   - Created Subjects: ${totalCreated}`);
    console.log(`   - Updated Subjects: ${totalUpdated}`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Curriculum registration failed:', error);
    process.exit(1);
  }
};

registerAllDepartmentsCurriculum();
