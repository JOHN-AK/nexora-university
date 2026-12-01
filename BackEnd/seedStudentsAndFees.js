import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Department from './src/models/Department.js';
import Course from './src/models/Course.js';
import Student from './src/models/Student.js';
import User from './src/models/User.js';
import Fee from './src/models/Fee.js';
import { hashPassword } from './src/utils/password.js';

dotenv.config();

/**
 * Seed 100+ Additional Students and Fee Invoices for Nexora University
 */
const seedStudentsAndFees = async () => {
  try {
    console.log('🔗 Connecting to MongoDB...');
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    await mongoose.connect(mongoUri, { dbName: 'ccms' });
    console.log('✅ Connected to MongoDB');

    const departments = await Department.find({});
    const courses = await Course.find({});

    if (departments.length === 0 || courses.length === 0) {
      console.log('❌ Departments or courses not found. Please run main academic seed first.');
      process.exit(1);
    }

    console.log('📁 Generating 100+ new students and fee records...');
    const defaultStudentPassword = await hashPassword('Student@12345');

    // Find highest existing student ID sequence to avoid duplicates
    const latestStudent = await Student.findOne({}).sort({ studentId: -1 });
    let startSeq = 1050;
    if (latestStudent && latestStudent.studentId) {
      const match = latestStudent.studentId.match(/\d+/);
      if (match) {
        startSeq = Math.max(1050, parseInt(match[0], 10) + 1);
      }
    }

    const firstNames = ['Liam', 'Olivia', 'Noah', 'Emma', 'Aria', 'Lucas', 'Mason', 'Ethan', 'Sophia', 'Isabella', 'Mia', 'Harper', 'Evelyn', 'Abigail', 'Logan', 'Jackson', 'Aiden', 'Elijah', 'Mateo', 'Benjamin'];
    const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin'];

    let createdStudentsCount = 0;
    let createdFeesCount = 0;

    // Distribute 100 students across the 19 departments
    for (let i = 0; i < 100; i++) {
      const dept = departments[i % departments.length];
      const course = courses.find(c => c.department.toString() === dept._id.toString()) || courses[0];

      const stuUserId = new mongoose.Types.ObjectId();
      const stuProfileId = new mongoose.Types.ObjectId();
      const studentIdStr = `STU${startSeq++}`;
      const fName = firstNames[i % firstNames.length];
      const lName = lastNames[(i * 3) % lastNames.length];
      const fullName = `${fName} ${lName}`;

      await Student.create({
        _id: stuProfileId,
        studentId: studentIdStr,
        fullName,
        phone: `+1555${Math.floor(1000000 + Math.random() * 9000000)}`,
        department: dept._id,
        course: course._id,
        academicYear: (i % 4) + 1,
        semester: (i % 8) + 1,
        userId: stuUserId,
      });

      const isPending = i % 5 === 0; // 20% pending activation, 80% active

      await User.create({
        _id: stuUserId,
        email: `${fName.toLowerCase()}.${lName.toLowerCase()}${studentIdStr.toLowerCase()}@nexora.edu`,
        password: defaultStudentPassword,
        role: 'student',
        accountStatus: isPending ? 'pending_activation' : 'active',
        profileId: stuProfileId,
        activatedAt: isPending ? undefined : new Date(),
      });

      createdStudentsCount++;

      // Create Fee Invoice for Student
      const tuitionFee = 45000;
      const libraryFee = 2500;
      const laboratoryFee = 5000;
      const otherDues = 1500;
      const totalAmount = tuitionFee + libraryFee + laboratoryFee + otherDues;

      const statuses = ['paid', 'pending', 'partial', 'overdue'];
      const status = statuses[i % statuses.length];
      const paidAmount = status === 'paid' ? totalAmount : (status === 'partial' ? 25000 : 0);

      await Fee.create({
        student: stuProfileId,
        academicSession: '2026-2027',
        semester: (i % 8) + 1,
        tuitionFee,
        libraryFee,
        laboratoryFee,
        otherDues,
        totalAmount,
        paidAmount,
        status,
        dueDate: new Date('2027-03-31T23:59:59.000Z'),
        paidAt: status === 'paid' || status === 'partial' ? new Date() : undefined,
        paymentMethod: status !== 'pending' ? 'online_portal' : undefined,
        transactionReference: status !== 'pending' ? `TXN-${Math.floor(100000 + Math.random() * 900000)}` : undefined,
      });

      createdFeesCount++;
    }

    console.log(`\n🎉 Bulk Student & Fee Seeding Complete!`);
    console.log(`   - Created Students: ${createdStudentsCount}`);
    console.log(`   - Created Fee Invoices: ${createdFeesCount}`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Bulk student & fee seeding failed:', error);
    process.exit(1);
  }
};

seedStudentsAndFees();
