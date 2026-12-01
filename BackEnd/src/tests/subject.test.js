import mongoose from 'mongoose';
import request from 'supertest';
import app from '../app.js';
import User from '../models/User.js';
import Department from '../models/Department.js';
import Course from '../models/Course.js';
import Subject from '../models/Subject.js';
import { hashPassword } from '../utils/password.js';
import { connectTestDatabase, closeTestDatabase } from '../config/testDatabase.js';

describe('CCMS Subject Management Model & API Test Suite (Stage 1)', () => {
  let adminUser;
  let adminToken;
  let studentUser;
  let studentToken;
  let testDept;
  let testCourse;

  beforeAll(async () => {
    await connectTestDatabase();

    // Clean up test artifacts
    await User.deleteMany({ email: { $in: ['subjadmin@ccms.edu', 'subjstudent@ccms.edu'] } });
    await Department.deleteMany({ departmentCode: 'SUBJTEST' });
    await Course.deleteMany({ courseCode: 'SUBJCSE' });
    await Subject.deleteMany({ subjectCode: { $in: ['01CC0502', '01CC0501', '01CE1503', '01CR0503', '01CC0503', '01CC0508', '01CC0505', 'INVALID99'] } });

    // Create test department and course
    testDept = await Department.create({
      departmentCode: 'SUBJTEST',
      name: 'Cyber Security Test Dept',
    });

    testCourse = await Course.create({
      courseCode: 'SUBJCSE',
      name: 'B.Tech in Computer Science and Engineering (Cyber Security)',
      department: testDept._id,
      duration: { years: 4, semesters: 8 },
    });

    // Create admin user & login
    adminUser = await User.create({
      email: 'subjadmin@ccms.edu',
      password: await hashPassword('AdminPass123!'),
      role: 'admin',
      accountStatus: 'active',
      activatedAt: new Date(),
      profileId: new mongoose.Types.ObjectId(),
    });

    const adminLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'subjadmin@ccms.edu',
      password: 'AdminPass123!',
    });
    adminToken = adminLogin.body.data.accessToken;

    // Create student user & login
    studentUser = await User.create({
      email: 'subjstudent@ccms.edu',
      password: await hashPassword('StudentPass123!'),
      role: 'student',
      accountStatus: 'active',
      activatedAt: new Date(),
      profileId: new mongoose.Types.ObjectId(),
    });

    const studentLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'subjstudent@ccms.edu',
      password: 'StudentPass123!',
    });
    studentToken = studentLogin.body.data.accessToken;
  }, 20000);

  afterAll(async () => {
    await User.deleteMany({ email: { $in: ['subjadmin@ccms.edu', 'subjstudent@ccms.edu'] } });
    await Department.deleteMany({ departmentCode: 'SUBJTEST' });
    await Course.deleteMany({ courseCode: 'SUBJCSE' });
    await Subject.deleteMany({ subjectCode: { $in: ['01CC0502', '01CC0501', '01CE1503', '01CR0503', '01CC0503', '01CC0508', '01CC0505', 'INVALID99'] } });
    await closeTestDatabase();
  }, 20000);

  test('SUBJ-01: Reject subject creation without required fields', async () => {
    const res = await request(app)
      .post('/api/v1/subjects')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Incomplete Subject',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('SUBJ-02: Reject subject creation by non-admin (Student)', async () => {
    const res = await request(app)
      .post('/api/v1/subjects')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        subjectCode: '01CC0502',
        name: 'WAS',
        departmentId: testDept._id,
        courseId: testCourse._id,
        semester: 5,
        subjectType: 'Mandatory',
      });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  test('SUBJ-03: Successfully create a valid subject as Admin', async () => {
    const res = await request(app)
      .post('/api/v1/subjects')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        subjectCode: '01CC0502',
        name: 'WAS',
        departmentId: testDept._id,
        courseId: testCourse._id,
        semester: 5,
        subjectType: 'Mandatory',
        description: 'Web Application Security',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.subjectCode).toBe('01CC0502');
    expect(res.body.data.subjectType).toBe('Mandatory');
  });

  test('SUBJ-04: Reject duplicate subject code creation', async () => {
    const res = await request(app)
      .post('/api/v1/subjects')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        subjectCode: '01CC0502',
        name: 'WAS Duplicate',
        departmentId: testDept._id,
        courseId: testCourse._id,
        semester: 5,
        subjectType: 'Mandatory',
      });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  test('SUBJ-05: List and filter subjects by department, course, semester, and type', async () => {
    // Create another subject for filtering
    await Subject.create({
      subjectCode: '01CC0508',
      name: 'IAM',
      department: testDept._id,
      course: testCourse._id,
      semester: 5,
      subjectType: 'Elective',
    });

    const res = await request(app)
      .get(`/api/v1/subjects?departmentId=${testDept._id}&semester=5&subjectType=Mandatory`)
      .set('Authorization', `Bearer ${studentToken}`); // Students can read subjects

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0].subjectCode).toBe('01CC0502');
  });

  test('SUBJ-06: Update and deactivate subject', async () => {
    const sub = await Subject.findOne({ subjectCode: '01CC0508' });

    const updateRes = await request(app)
      .patch(`/api/v1/subjects/${sub._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Identity and Access Management Updated',
      });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.name).toBe('Identity and Access Management Updated');

    const deactivateRes = await request(app)
      .patch(`/api/v1/subjects/${sub._id}/toggle-active`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(deactivateRes.status).toBe(200);
    expect(deactivateRes.body.data.isActive).toBe(false);
  });
});
