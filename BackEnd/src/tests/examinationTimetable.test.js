import mongoose from 'mongoose';
import request from 'supertest';
import app from '../app.js';
import User from '../models/User.js';
import Department from '../models/Department.js';
import Course from '../models/Course.js';
import Subject from '../models/Subject.js';
import Examination from '../models/Examination.js';
import Student from '../models/Student.js';
import StudentSubjectEnrollment from '../models/StudentSubjectEnrollment.js';
import { hashPassword } from '../utils/password.js';
import { connectTestDatabase, closeTestDatabase } from '../config/testDatabase.js';

describe('CCMS Personalized Examination Timetable Test Suite (Phase 2)', () => {
  let studentUser1;
  let studentToken1;
  let studentUser2;
  let studentToken2;
  let testDept;
  let testCourse;
  let mandateSub;
  let electivePE1A;
  let electivePE1B;
  let student1Doc;
  let student2Doc;
  let examMandate;
  let examPE1A;
  let examPE1B;

  beforeAll(async () => {
    await connectTestDatabase();

    // Cleanup
    await User.deleteMany({ email: { $in: ['p2student1@ccms.edu', 'p2student2@ccms.edu'] } });
    await Department.deleteMany({ departmentCode: 'PTEST' });
    await Course.deleteMany({ courseCode: 'PCSE' });
    await Subject.deleteMany({ subjectCode: { $in: ['P2M1', 'P2E1A', 'P2E1B'] } });
    await Examination.deleteMany({ examName: /^P2 Exam/ });

    testDept = await Department.create({
      departmentCode: 'PTEST',
      name: 'Phase 2 Test Dept',
    });

    testCourse = await Course.create({
      courseCode: 'PCSE',
      name: 'B.Tech P2 Course',
      department: testDept._id,
      duration: { years: 4, semesters: 8 },
    });

    mandateSub = await Subject.create({
      subjectCode: 'P2M1',
      name: 'P2 Mandatory Core',
      department: testDept._id,
      course: testCourse._id,
      semester: 5,
      subjectType: 'Mandatory',
      isActive: true,
    });

    electivePE1A = await Subject.create({
      subjectCode: 'P2E1A',
      name: 'P2 Elective A (CCS)',
      department: testDept._id,
      course: testCourse._id,
      semester: 5,
      subjectType: 'Elective',
      electiveGroup: 'PE1',
      isActive: true,
    });

    electivePE1B = await Subject.create({
      subjectCode: 'P2E1B',
      name: 'P2 Elective B (Alternative)',
      department: testDept._id,
      course: testCourse._id,
      semester: 5,
      subjectType: 'Elective',
      electiveGroup: 'PE1',
      isActive: true,
    });

    // Create examinations
    examMandate = await Examination.create({
      examName: 'P2 Exam Mandatory',
      examType: 'final',
      course: testCourse._id,
      department: testDept._id,
      subject: mandateSub._id,
      semester: 5,
      examDate: new Date('2026-12-07T09:00:00.000Z'),
      startTime: '09:00',
      endTime: '11:00',
      reportingTime: '08:30',
      duration: 120,
      location: 'Room 101',
      maxMarks: 100,
      passingMarks: 40,
      schedulePublished: true,
      isActive: true,
    });

    examPE1A = await Examination.create({
      examName: 'P2 Exam Elective A',
      examType: 'final',
      course: testCourse._id,
      department: testDept._id,
      subject: electivePE1A._id,
      semester: 5,
      examDate: new Date('2026-12-09T09:00:00.000Z'),
      startTime: '09:00',
      endTime: '11:00',
      reportingTime: '08:30',
      duration: 120,
      location: 'Room 102',
      maxMarks: 100,
      passingMarks: 40,
      schedulePublished: true,
      isActive: true,
    });

    examPE1B = await Examination.create({
      examName: 'P2 Exam Elective B',
      examType: 'final',
      course: testCourse._id,
      department: testDept._id,
      subject: electivePE1B._id,
      semester: 5,
      examDate: new Date('2026-12-11T09:00:00.000Z'),
      startTime: '09:00',
      endTime: '11:00',
      reportingTime: '08:30',
      duration: 120,
      location: 'Room 103',
      maxMarks: 100,
      passingMarks: 40,
      schedulePublished: true,
      isActive: true,
    });

    // Student 1 (Selected Elective A)
    studentUser1 = await User.create({
      email: 'p2student1@ccms.edu',
      password: await hashPassword('StudentPass123!'),
      role: 'student',
      accountStatus: 'active',
      activatedAt: new Date(),
      profileId: new mongoose.Types.ObjectId(),
    });

    student1Doc = await Student.create({
      _id: studentUser1.profileId,
      studentId: 'STU9001',
      fullName: 'Student One (Elective A)',
      department: testDept._id,
      course: testCourse._id,
      academicYear: 3,
      semester: 5,
      userId: studentUser1._id,
    });

    await StudentSubjectEnrollment.create({
      student: student1Doc._id,
      department: testDept._id,
      course: testCourse._id,
      semester: 5,
      subjects: [
        { subject: mandateSub._id, enrollmentType: 'Mandatory' },
        { subject: electivePE1A._id, enrollmentType: 'Elective', electiveGroup: 'PE1' },
      ],
      status: 'LOCKED',
      submittedAt: new Date(),
    });

    const login1 = await request(app).post('/api/v1/auth/login').send({
      email: 'p2student1@ccms.edu',
      password: 'StudentPass123!',
    });
    studentToken1 = login1.body.data.accessToken;

    // Student 2 (Selected Elective B)
    studentUser2 = await User.create({
      email: 'p2student2@ccms.edu',
      password: await hashPassword('StudentPass123!'),
      role: 'student',
      accountStatus: 'active',
      activatedAt: new Date(),
      profileId: new mongoose.Types.ObjectId(),
    });

    student2Doc = await Student.create({
      _id: studentUser2.profileId,
      studentId: 'STU9002',
      fullName: 'Student Two (Elective B)',
      department: testDept._id,
      course: testCourse._id,
      academicYear: 3,
      semester: 5,
      userId: studentUser2._id,
    });

    await StudentSubjectEnrollment.create({
      student: student2Doc._id,
      department: testDept._id,
      course: testCourse._id,
      semester: 5,
      subjects: [
        { subject: mandateSub._id, enrollmentType: 'Mandatory' },
        { subject: electivePE1B._id, enrollmentType: 'Elective', electiveGroup: 'PE1' },
      ],
      status: 'LOCKED',
      submittedAt: new Date(),
    });

    const login2 = await request(app).post('/api/v1/auth/login').send({
      email: 'p2student2@ccms.edu',
      password: 'StudentPass123!',
    });
    studentToken2 = login2.body.data.accessToken;
  }, 20000);

  afterAll(async () => {
    await User.deleteMany({ email: { $in: ['p2student1@ccms.edu', 'p2student2@ccms.edu'] } });
    await Student.deleteMany({ studentId: { $in: ['STU9001', 'STU9002'] } });
    await StudentSubjectEnrollment.deleteMany({ student: { $in: [student1Doc?._id, student2Doc?._id] } });
    await Examination.deleteMany({ examName: /^P2 Exam/ });
    await Subject.deleteMany({ subjectCode: { $in: ['P2M1', 'P2E1A', 'P2E1B'] } });
    await Course.deleteMany({ courseCode: 'P2CSE' });
    await Department.deleteMany({ departmentCode: 'PTEST' });
    await closeTestDatabase();
  }, 20000);

  test('EXM-P04/06: Student 1 sees mandatory exam and Elective A, but NOT unselected Elective B', async () => {
    const res = await request(app)
      .get('/api/v1/examinations/my-timetable?semester=5')
      .set('Authorization', `Bearer ${studentToken1}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    const exams = res.body.data.examinations;
    expect(exams.length).toBe(2);

    const examCodes = exams.map(e => e.subject.subjectCode);
    expect(examCodes).toContain('P2M1');
    expect(examCodes).toContain('P2E1A');
    expect(examCodes).not.toContain('P2E1B');
  });

  test('EXM-P04/06: Student 2 sees mandatory exam and Elective B, but NOT unselected Elective A', async () => {
    const res = await request(app)
      .get('/api/v1/examinations/my-timetable?semester=5')
      .set('Authorization', `Bearer ${studentToken2}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    const exams = res.body.data.examinations;
    expect(exams.length).toBe(2);

    const examCodes = exams.map(e => e.subject.subjectCode);
    expect(examCodes).toContain('P2M1');
    expect(examCodes).toContain('P2E1B');
    expect(examCodes).not.toContain('P2E1A');
  });
});
