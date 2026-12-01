import mongoose from 'mongoose';
import request from 'supertest';
import app from '../app.js';
import User from '../models/User.js';
import Department from '../models/Department.js';
import Course from '../models/Course.js';
import Subject from '../models/Subject.js';
import Examination from '../models/Examination.js';
import { hashPassword } from '../utils/password.js';
import { connectTestDatabase, closeTestDatabase } from '../config/testDatabase.js';

describe('CCMS Examination Extension Test Suite (Phase 1)', () => {
  let adminUser;
  let adminToken;
  let studentUser;
  let studentToken;
  let testDept;
  let testCourse;
  let testSubject;

  beforeAll(async () => {
    await connectTestDatabase();

    await User.deleteMany({ email: { $in: ['examadmin@ccms.edu', 'examstudent@ccms.edu'] } });
    await Department.deleteMany({ departmentCode: 'EXMTEST' });
    await Course.deleteMany({ courseCode: 'EXMCSE' });
    await Subject.deleteMany({ subjectCode: 'EXMSUB1' });
    await Examination.deleteMany({ examName: /^Test Exam|MU FINAL/ });

    testDept = await Department.create({
      departmentCode: 'EXMTEST',
      name: 'Examination Test Dept',
    });

    testCourse = await Course.create({
      courseCode: 'EXMCSE',
      name: 'B.Tech Exam Test Course',
      department: testDept._id,
      duration: { years: 4, semesters: 8 },
    });

    testSubject = await Subject.create({
      subjectCode: 'EXMSUB1',
      name: 'Test Subject',
      department: testDept._id,
      course: testCourse._id,
      semester: 5,
      subjectType: 'Mandatory',
      isActive: true,
    });

    adminUser = await User.create({
      email: 'examadmin@ccms.edu',
      password: await hashPassword('AdminPass123!'),
      role: 'admin',
      accountStatus: 'active',
      activatedAt: new Date(),
      profileId: new mongoose.Types.ObjectId(),
    });

    const adminLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'examadmin@ccms.edu',
      password: 'AdminPass123!',
    });
    adminToken = adminLogin.body.data.accessToken;

    studentUser = await User.create({
      email: 'examstudent@ccms.edu',
      password: await hashPassword('StudentPass123!'),
      role: 'student',
      accountStatus: 'active',
      activatedAt: new Date(),
      profileId: new mongoose.Types.ObjectId(),
    });

    const studentLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'examstudent@ccms.edu',
      password: 'StudentPass123!',
    });
    studentToken = studentLogin.body.data.accessToken;
  }, 20000);

  afterAll(async () => {
    await User.deleteMany({ email: { $in: ['examadmin@ccms.edu', 'examstudent@ccms.edu'] } });
    await Department.deleteMany({ departmentCode: 'EXMTEST' });
    await Course.deleteMany({ courseCode: 'EXMCSE' });
    await Subject.deleteMany({ subjectCode: 'EXMSUB1' });
    await Examination.deleteMany({ examName: /^Test Exam|MU FINAL/ });
    await closeTestDatabase();
  }, 20000);

  test('EXM-01: Reject examination creation with end time earlier than start time', async () => {
    const res = await request(app)
      .post('/api/v1/examinations')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        examName: 'Test Exam Invalid Times',
        examType: 'final',
        courseId: testCourse._id,
        departmentId: testDept._id,
        subjectId: testSubject._id,
        semester: 5,
        examDate: '2026-12-07',
        startTime: '11:00',
        endTime: '09:00',
        reportingTime: '08:30',
        maxMarks: 100,
        passingMarks: 40,
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('EXM-02: Successfully create valid subject-specific examination with full timing and location', async () => {
    const res = await request(app)
      .post('/api/v1/examinations')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        examName: 'MU FINAL / ESE EXAM - Test',
        examType: 'final',
        courseId: testCourse._id,
        departmentId: testDept._id,
        subjectId: testSubject._id,
        semester: 5,
        examDate: '2026-12-07',
        startTime: '09:00',
        endTime: '11:00',
        reportingTime: '08:30',
        duration: 120,
        location: 'Block A - Room 101',
        maxMarks: 100,
        passingMarks: 40,
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.examName).toBe('MU FINAL / ESE EXAM - Test');
    expect(res.body.data.startTime).toBe('09:00');
    expect(res.body.data.endTime).toBe('11:00');
    expect(res.body.data.subject._id.toString()).toBe(testSubject._id.toString());
    expect(res.body.data.semester).toBe(5);
  });
});
