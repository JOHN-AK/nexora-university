import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';
import Department from './src/models/Department.js';
import Course from './src/models/Course.js';
import Faculty from './src/models/Faculty.js';
import Student from './src/models/Student.js';
import Invitation from './src/models/Invitation.js';
import { hashPassword } from './src/utils/password.js';

dotenv.config();

/**
 * Seed Database with Departments, HODs, Courses, and Sample Students per department
 */
const seedDatabase = async () => {
  try {
    console.log('🌱 Starting comprehensive Nexora University student & faculty seed...');

    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    await mongoose.connect(mongoUri, {
      dbName: 'ccms',
    });
    console.log('✅ Connected to MongoDB');

    if (process.env.NODE_ENV === 'development') {
      console.log('🧹 Cleaning existing academic data, faculty, and students...');
      await Department.deleteMany({});
      await Course.deleteMany({});
      await Faculty.deleteMany({});
      await Student.deleteMany({});
      await Invitation.deleteMany({});
      await User.deleteMany({ role: { $ne: 'admin' } });
    }

    const programs = [
      { code: 'CE', name: 'Computer Engineering', deptCode: 'CE', hodName: 'Dr. Arthur Wellesley', hodEmail: 'arthur.wellesley@nexora.edu', empId: 'EMP1001' },
      { code: 'CSE', name: 'Computer Science & Engineering', deptCode: 'CSE', hodName: 'Dr. Marie Curie', hodEmail: 'marie.curie@nexora.edu', empId: 'EMP1002' },
      { code: 'CSAI', name: 'Computer Science & Engineering Artificial Intelligence', deptCode: 'CSAI', hodName: 'Dr. Nikola Tesla', hodEmail: 'nikola.tesla@nexora.edu', empId: 'EMP1003' },
      { code: 'CSAIDS', name: 'Computer Science & Engineering (AI & DS)', deptCode: 'CSAIDS', hodName: 'Dr. Charles Babbage', hodEmail: 'charles.babbage@nexora.edu', empId: 'EMP1004' },
      { code: 'CSAIML', name: 'Computer Science & Engineering (AI & ML)', deptCode: 'CSAIML', hodName: 'Dr. Ada Lovelace', hodEmail: 'ada.lovelace@nexora.edu', empId: 'EMP1005' },
      { code: 'CSCCS', name: 'Computer Science & Engineering Cyber Security', deptCode: 'CSCCS', hodName: 'Dr. Grace Hopper', hodEmail: 'grace.hopper@nexora.edu', empId: 'EMP1006' },
      { code: 'ICT', name: 'Information & Communication Technology', deptCode: 'ICT', hodName: 'Dr. Tim Berners-Lee', hodEmail: 'tim.berners@nexora.edu', empId: 'EMP1007' },
      { code: 'ECE', name: 'Electronics and Communication Engineering', deptCode: 'ECE', hodName: 'Dr. James Clerk Maxwell', hodEmail: 'james.maxwell@nexora.edu', empId: 'EMP1008' },
      { code: 'ECEAIML', name: 'Electronics and Communication Engineering - AI & ML', deptCode: 'ECEAIML', hodName: 'Dr. Hedy Lamarr', hodEmail: 'hedy.lamarr@nexora.edu', empId: 'EMP1009' },
      { code: 'ECEVLSI', name: 'Electronics and Communication Engineering - VLSI', deptCode: 'ECEVLSI', hodName: 'Dr. Robert Noyce', hodEmail: 'robert.noyce@nexora.edu', empId: 'EMP1010' },
      { code: 'BIO', name: 'Bioinformatics', deptCode: 'BIO', hodName: 'Dr. Rosalind Franklin', hodEmail: 'rosalind.franklin@nexora.edu', empId: 'EMP1011' },
      { code: 'CHEM', name: 'Chemical Engineering', deptCode: 'CHEM', hodName: 'Dr. Linus Pauling', hodEmail: 'linus.pauling@nexora.edu', empId: 'EMP1012' },
      { code: 'CIVIL', name: 'Civil Engineering', deptCode: 'CIVIL', hodName: 'Dr. Isambard Brunel', hodEmail: 'isambard.brunel@nexora.edu', empId: 'EMP1013' },
      { code: 'EE', name: 'Electrical Engineering', deptCode: 'EE', hodName: 'Dr. Alessandro Volta', hodEmail: 'alessandro.volta@nexora.edu', empId: 'EMP1014' },
      { code: 'ME', name: 'Mechanical Engineering', deptCode: 'ME', hodName: 'Dr. Rudolf Diesel', hodEmail: 'rudolf.diesel@nexora.edu', empId: 'EMP1015' },
      { code: 'MERA', name: 'Mechanical Engineering Robotics & Automation', deptCode: 'MERA', hodName: 'Dr. George Devol', hodEmail: 'george.devol@nexora.edu', empId: 'EMP1016' },
      { code: 'MEAIML', name: 'Mechanical Engineering AI & ML', deptCode: 'MEAIML', hodName: 'Dr. Edwards Deming', hodEmail: 'edwards.deming@nexora.edu', empId: 'EMP1017' },
      { code: 'BSAIML', name: 'BS in AI & ML', deptCode: 'BSAIML', hodName: 'Dr. Herbert Simon', hodEmail: 'herbert.simon@nexora.edu', empId: 'EMP1018' },
      { code: 'BSAIDS', name: 'BS in AI & DS', deptCode: 'BSAIDS', hodName: 'Dr. John McCarthy', hodEmail: 'john.mccarthy@nexora.edu', empId: 'EMP1019' },
    ];

    console.log('📁 Creating 19 departments, courses, HODs, and sample active students...');
    const defaultFacultyPassword = await hashPassword('Faculty@12345');
    const defaultStudentPassword = await hashPassword('Student@12345');

    let studentSeq = 1001;

    for (const prog of programs) {
      const dept = await Department.create({
        departmentCode: prog.deptCode,
        name: prog.name,
        description: `Department of ${prog.name}`,
      });

      const course = await Course.create({
        courseCode: prog.code,
        name: prog.name,
        department: dept._id,
        duration: { years: 4, semesters: 8 },
      });

      // Create Faculty HOD
      const facUserId = new mongoose.Types.ObjectId();
      const facId = new mongoose.Types.ObjectId();
      const faculty = await Faculty.create({
        _id: facId,
        employeeId: prog.empId,
        fullName: prog.hodName,
        department: dept._id,
        designation: 'Professor',
        userId: facUserId,
      });

      await User.create({
        _id: facUserId,
        email: prog.hodEmail,
        password: defaultFacultyPassword,
        role: 'faculty',
        accountStatus: 'active',
        profileId: facId,
        activatedAt: new Date(),
      });

      dept.headOfDepartment = facId;
      await dept.save();

      // Create 2 sample active students for this department/course
      for (let s = 1; s <= 2; s++) {
        const stuUserId = new mongoose.Types.ObjectId();
        const stuProfileId = new mongoose.Types.ObjectId();
        const studentIdStr = `STU${studentSeq++}`;

        await Student.create({
          _id: stuProfileId,
          studentId: studentIdStr,
          fullName: `Student ${studentIdStr} (${prog.code})`,
          phone: '+15550192834',
          department: dept._id,
          course: course._id,
          academicYear: 3,
          semester: 5,
          userId: stuUserId,
        });

        await User.create({
          _id: stuUserId,
          email: `${studentIdStr.toLowerCase()}@nexora.edu`,
          password: defaultStudentPassword,
          role: 'student',
          accountStatus: 'active',
          profileId: stuProfileId,
          activatedAt: new Date(),
        });
      }

      console.log(`   + Created Dept [${prog.deptCode}], HOD, Course, & 2 active students.`);
    }

    // Ensure Admin User exists
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
      console.log('👤 Creating admin user...');
      const hashedPassword = await hashPassword('Admin@123456');
      await User.create({
        email: 'admin@nexora.edu',
        password: hashedPassword,
        role: 'admin',
        accountStatus: 'active',
        profileId: new mongoose.Types.ObjectId(),
        activatedAt: new Date(),
      });
    }

    console.log('✅ Comprehensive student & faculty seed completed successfully for Nexora University!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
};

seedDatabase();
