import mongoose from 'mongoose';
import request from 'supertest';
import app from '../app.js';
import User from '../models/User.js';
import Department from '../models/Department.js';
import Course from '../models/Course.js';
import Subject from '../models/Subject.js';
import Student from '../models/Student.js';
import StudentSubjectEnrollment from '../models/StudentSubjectEnrollment.js';
import { hashPassword } from '../utils/password.js';
import { connectTestDatabase, closeTestDatabase } from '../config/testDatabase.js';

describe('CCMS Student Subject Enrollment Test Suite', () => {
  let studentUser;
  let studentToken;
  let testDept;
  let testCourse;
  let mandatorySub;
  let electiveSub1;
  let electiveSub2;
  let studentDoc;

  beforeAll(async () => {
    await connectTestDatabase();

    // Clean up test artifacts
    await User.deleteMany({ email: 'enrollstudent@ccms.edu' });
    await Department.deleteMany({ departmentCode: 'ENRTEST' });
    await Course.deleteMany({ courseCode: 'ENRCSE' });
    await Subject.deleteMany({ subjectCode: { $in: ['ENRM1', 'ENRE1', 'ENRE2'] } });

    testDept = await Department.create({
      departmentCode: 'ENRTEST',
      name: 'Enrollment Test Dept',
    });

    testCourse = await Course.create({
      courseCode: 'ENRCSE',
      name: 'B.Tech Cyber Security Enrollment Test',
      department: testDept._id,
      duration: { years: 4, semesters: 8 },
    });

    mandatorySub = await Subject.create({
      subjectCode: 'ENRM1',
      name: 'Mandatory Security Core',
      department: testDept._id,
      course: testCourse._id,
      semester: 5,
      subjectType: 'Mandatory',
    });

    electiveSub1 = await Subject.create({
      subjectCode: 'ENRE1',
      name: 'Elective Option A',
      department: testDept._id,
      course: testCourse._id,
      semester: 5,
      subjectType: 'Elective',
      electiveGroup: 'PE1',
    });

    electiveSub2 = await Subject.create({
      subjectCode: 'ENRE2',
      name: 'Elective Option B',
      department: testDept._id,
      course: testCourse._id,
      semester: 5,
      subjectType: 'Elective',
      electiveGroup: 'PE1',
    });

    studentUser = await User.create({
      email: 'enrollstudent@ccms.edu',
      password: await hashPassword('StudentPass123!'),
      role: 'student',
      accountStatus: 'active',
      activatedAt: new Date(),
      profileId: new mongoose.Types.ObjectId(),
    });

    studentDoc = await Student.create({
      _id: studentUser.profileId,
      studentId: 'STU9999',
      fullName: 'Enrollment Test Student',
      department: testDept._id,
      course: testCourse._id,
      academicYear: 3,
      semester: 5,
      userId: studentUser._id,
    });

    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'enrollstudent@ccms.edu',
      password: 'StudentPass123!',
    });
    studentToken = loginRes.body.data.accessToken;
  }, 20000);

  afterAll(async () => {
    await User.deleteOne({ email: 'enrollstudent@ccms.edu' });
    await Student.deleteOne({ studentId: 'STU9999' });
    await Department.findByIdAndDelete(testDept?._id);
    await Course.findByIdAndDelete(testCourse?._id);
    await Subject.deleteMany({ subjectCode: { $in: ['ENRM1', 'ENRE1', 'ENRE2'] } });
    await StudentSubjectEnrollment.deleteMany({ student: studentDoc?._id });
    await closeTestDatabase();
  }, 20000);

  test('ENR-01: Get student enrollment automatically pre-assigns mandatory subjects', async () => {
    const res = await request(app)
      .get('/api/v1/enrollments/me?semester=5')
      .set('Authorization', `Bearer ${studentToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.enrollment).toBeDefined();
    expect(res.body.data.enrollment.subjects.length).toBe(1);
    expect(res.body.data.enrollment.subjects[0].enrollmentType).toBe('Mandatory');
  });

  test('ENR-02: Successfully submit elective selection and lock enrollment', async () => {
    const res = await request(app)
      .post('/api/v1/enrollments/submit')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        semester: 5,
        selectedElectives: {
          PE1: electiveSub1._id,
        },
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('LOCKED');
    expect(res.body.data.subjects.length).toBe(2); // 1 mandatory + 1 elective
  });

  test('ENR-03: Reject subsequent modification once enrollment is permanently locked', async () => {
    const res = await request(app)
      .post('/api/v1/enrollments/submit')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        semester: 5,
        selectedElectives: {
          PE1: electiveSub2._id, // trying to change selection
        },
      });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe('ENROLLMENT_LOCKED');
  });
});
