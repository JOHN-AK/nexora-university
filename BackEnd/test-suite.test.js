import mongoose from 'mongoose';
import request from 'supertest';
import app from './src/app.js';
import User from './src/models/User.js';
import Session from './src/models/Session.js';
import RefreshToken from './src/models/RefreshToken.js';
import Student from './src/models/Student.js';
import Department from './src/models/Department.js';
import Course from './src/models/Course.js';
import Examination from './src/models/Examination.js';
import Result from './src/models/Result.js';
import Announcement from './src/models/Announcement.js';
import AnnouncementRead from './src/models/AnnouncementRead.js';
import Timetable from './src/models/Timetable.js';
import Classroom from './src/models/Classroom.js';
import Faculty from './src/models/Faculty.js';
import Invitation from './src/models/Invitation.js';
import config from './src/config/env.js';
import { hashPassword } from './src/utils/password.js';

describe('CCMS Authentication & Session Lifecycle Test Suite', () => {
  let testUser = null;
  let testUserPassword = 'SecurePassword123!';

  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(config.mongoUri);
    }

    await User.deleteMany({ email: 'testauth@ccms.edu' });
    await User.deleteMany({ email: 'testadmin@ccms.edu' });
    await User.deleteMany({ email: 'teststudent@ccms.edu' });

    const hashedPassword = await hashPassword(testUserPassword);
    testUser = await User.create({
      email: 'testauth@ccms.edu',
      password: hashedPassword,
      role: 'student',
      accountStatus: 'active',
      activatedAt: new Date(),
      profileId: new mongoose.Types.ObjectId(),
      institutionalId: 'test-institutional-id-1',
    });

    await User.deleteMany({ email: 'testadmin@ccms.edu' });
    await User.deleteMany({ email: 'teststudent@ccms.edu' });
  });

  afterAll(async () => {
    if (testUser && testUser._id) {
      await User.deleteMany({ email: 'testauth@ccms.edu' });
      await Session.deleteMany({ userId: testUser._id });
      await RefreshToken.deleteMany({ userId: testUser._id });
    }
    await User.deleteMany({ email: { $in: ['testadmin@ccms.edu', 'teststudent@ccms.edu', 'testadmin2@ccms.edu', 'testfaculty2@ccms.edu', 'testfaculty3@ccms.edu', 'testadmin3@ccms.edu', 'testadmin4@ccms.edu', 'testadmin5@ccms.edu', 'anishsharma@nexora.edu'] } });
    await User.deleteMany({ institutionalId: null });
    await Student.deleteMany({ studentId: /^TEST_STU/ });
    await Student.deleteMany({ studentId: 'STU1001' });
    await Department.deleteMany({ departmentCode: { $in: ['TESTDEPT', 'TSD', 'FTEST'] } });
    await Course.deleteMany({ courseCode: { $in: ['TEST101', 'TST203'] } });
    await Examination.deleteMany({ examName: 'Test Exam' });
    await Faculty.deleteMany({ employeeId: { $in: ['EMP9999', 'EMP9997', 'EMP5001', 'EMP0001'] } });
    await Classroom.deleteMany({ roomNumber: 'ROOM101' });
    await Result.deleteMany({});
    await Timetable.deleteMany({});
  });

  test('TEST-01: Successful login creates session and cookie', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'testauth@ccms.edu',
        password: testUserPassword,
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeDefined();

    const cookies = res.headers['set-cookie'];
    expect(cookies).toBeDefined();
    expect(cookies.some(c => c.includes('refreshToken='))).toBe(true);
  });

  test('TEST-02: Successful refresh token rotation', async () => {
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'testauth@ccms.edu',
        password: testUserPassword,
      });

    const cookie = loginRes.headers['set-cookie'];

    const refreshRes = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', cookie);

    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.success).toBe(true);
    expect(refreshRes.body.data.accessToken).toBeDefined();
  });

  test('TEST-03: Token reuse detection revokes family and session', async () => {
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'testauth@ccms.edu',
        password: testUserPassword,
      });

    const cookie = loginRes.headers['set-cookie'];

    const refresh1 = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', cookie);

    expect(refresh1.status).toBe(200);
    const newCookie = refresh1.headers['set-cookie'];

    const reuseRes = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', cookie);

    expect(reuseRes.status).toBe(401);
    expect(reuseRes.body.message).toContain('Token reuse detected');

    const refreshR2 = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', newCookie);

    expect(refreshR2.status).toBe(401);
  });

  test('TEST-04: Logout revokes session and clears cookie', async () => {
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'testauth@ccms.edu',
        password: testUserPassword,
      });

    const accessToken = loginRes.body.data.accessToken;
    const cookie = loginRes.headers['set-cookie'];

    const logoutRes = await request(app)
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('Cookie', cookie);

    expect(logoutRes.status).toBe(200);
    expect(logoutRes.body.success).toBe(true);
  });

  test('TEST-05: Examination creation and result entry authorization', async () => {
    // 1. Test that Student cannot create exam
    const studentLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'testauth@ccms.edu',
      password: testUserPassword,
    });
    const studentToken = studentLogin.body.data.accessToken;

    const forbiddenRes = await request(app)
      .post('/api/v1/examinations')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ examName: 'Hack Exam' });

    expect(forbiddenRes.status).toBe(403);

    // 2. Setup Admin and Department and Course
    const adminUser = await User.create({
      email: 'testadmin@ccms.edu',
      password: await hashPassword('SecurePassword123!'),
      role: 'admin',
      accountStatus: 'active',
      activatedAt: new Date(),
      profileId: new mongoose.Types.ObjectId(),
      institutionalId: 'TEST_ADMIN_01',
    });

    const dept = await Department.create({
      departmentCode: 'TESTDEPT',
      name: 'Test Department',
    });

    const course = await Course.create({
      courseCode: 'TEST101',
      name: 'Test Course',
      department: dept._id,
      duration: {
        years: 4,
        semesters: 8,
      },
    });

    const studentUser = await User.create({
      email: 'teststudent@ccms.edu',
      password: await hashPassword('SecurePassword123!'),
      role: 'student',
      accountStatus: 'active',
      activatedAt: new Date(),
      profileId: new mongoose.Types.ObjectId(),
      institutionalId: 'TEST_STU_01',
    });

    const student = await Student.create({
      studentId: 'STU1001',
      fullName: 'Test Student',
      department: dept._id,
      course: course._id,
      academicYear: 1,
      semester: 1,
      userId: studentUser._id,
    });

    const adminLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'testadmin@ccms.edu',
      password: 'SecurePassword123!',
    });
    const adminToken = adminLogin.body.data.accessToken;

    const examRes = await request(app)
      .post('/api/v1/examinations')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        examName: 'Test Exam',
        examType: 'midterm',
        courseId: course._id,
        examDate: new Date().toISOString(),
        maxMarks: 100,
        passingMarks: 40,
      });

    expect(examRes.status).toBe(201);
    const examId = examRes.body.data._id;

    // Test result entry
    const resultRes = await request(app)
      .post('/api/v1/results/enter')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        examinationId: examId,
        results: [
          {
            studentId: student._id,
            obtainedMarks: 85,
          },
        ],
      });

    expect(resultRes.status).toBe(200);
    const savedResult = await Result.findOne({ examination: examId, student: student._id });
    expect(savedResult).toBeDefined();
    expect(savedResult.grade).toBe('A');
    expect(savedResult.status).toBe('pass');
  });

  test('TEST-06: Timetable conflict detection and classroom scheduling', async () => {
    // 1. Setup Admin and Department, Course, Faculty, Classroom
    const adminUser = await User.create({
      email: 'testadmin2@ccms.edu',
      password: await hashPassword('SecurePassword123!'),
      role: 'admin',
      accountStatus: 'active',
      activatedAt: new Date(),
      profileId: new mongoose.Types.ObjectId(),
    });

    const adminLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'testadmin2@ccms.edu',
      password: 'SecurePassword123!',
    });
    const adminToken = adminLogin.body.data.accessToken;

    const dept = await Department.create({
      departmentCode: 'TSD',
      name: 'Test Department 2',
    });

    const course = await Course.create({
      courseCode: 'TST203',
      name: 'Test Course 2',
      department: dept._id,
      duration: { years: 4, semesters: 8 },
    });

    const facultyUser = await User.create({
      email: 'testfaculty2@ccms.edu',
      password: await hashPassword('SecurePassword123!'),
      role: 'faculty',
      accountStatus: 'active',
      activatedAt: new Date(),
      profileId: new mongoose.Types.ObjectId(),
    });

    const faculty2User = await User.create({
      email: 'testfaculty3@ccms.edu',
      password: await hashPassword('SecurePassword123!'),
      role: 'faculty',
      accountStatus: 'active',
      activatedAt: new Date(),
      profileId: new mongoose.Types.ObjectId(),
    });

    const faculty = await Faculty.create({
      employeeId: 'EMP9999',
      fullName: 'Test Faculty',
      department: dept._id,
      designation: 'Professor',
      isActive: true,
      userId: facultyUser._id,
    });

    const faculty2 = await Faculty.create({
      employeeId: 'EMP9997',
      fullName: 'Test Faculty 2',
      department: dept._id,
      designation: 'Professor',
      isActive: true,
      userId: faculty2User._id,
    });

    const classroom = await Classroom.create({
      roomNumber: 'ROOM101',
      building: 'Main Hall',
      capacity: 50,
    });

    // 2. Create valid timetable entry
    const sched1 = await request(app)
      .post('/api/v1/timetable')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        departmentId: dept._id,
        courseId: course._id,
        facultyId: faculty._id,
        classroomId: classroom._id,
        dayOfWeek: 'Monday',
        startTime: '09:00',
        endTime: '10:30',
      });

    expect(sched1.status).toBe(201);

    // 3. Attempt overlapping classroom conflict
    const sched2 = await request(app)
      .post('/api/v1/timetable')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        departmentId: dept._id,
        courseId: course._id,
        facultyId: faculty2._id, // different active faculty
        classroomId: classroom._id, // same classroom
        dayOfWeek: 'Monday',
        startTime: '10:00',
        endTime: '11:00', // overlaps with 09:00-10:30
      });

    expect(sched2.status).toBe(409);
    expect(sched2.body.message).toContain('Classroom conflict');

    // Clean up
    await User.deleteMany({ email: { $in: ['testadmin2@ccms.edu', 'testfaculty2@ccms.edu', 'testfaculty3@ccms.edu'] } });
    await Department.findByIdAndDelete(dept._id);
    await Course.findByIdAndDelete(course._id);
    await Faculty.deleteMany({ employeeId: { $in: ['EMP9999', 'EMP9997'] } });
    await Classroom.findByIdAndDelete(classroom._id);
    await Timetable.deleteMany({ department: dept._id });
  });

  test('TEST-07: Announcement creation, publishing, audience filtering, and read tracking', async () => {
    const adminUser = await User.create({
      email: 'testadmin3@ccms.edu',
      password: await hashPassword('SecurePassword123!'),
      role: 'admin',
      accountStatus: 'active',
      activatedAt: new Date(),
      profileId: new mongoose.Types.ObjectId(),
    });

    const adminLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'testadmin3@ccms.edu',
      password: 'SecurePassword123!',
    });
    const adminToken = adminLogin.body.data.accessToken;

    const annRes = await request(app)
      .post('/api/v1/announcements')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Student Exam Notice',
        content: 'Midterm exams begin next Monday.',
        category: 'exam',
        targetAudience: 'students',
        status: 'published',
      });

    expect(annRes.status).toBe(201);
    const annId = annRes.body.data._id;

    // Student reads announcement
    const studentLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'testauth@ccms.edu',
      password: testUserPassword,
    });
    const studentToken = studentLogin.body.data.accessToken;

    const readRes = await request(app)
      .post(`/api/v1/announcements/${annId}/read`)
      .set('Authorization', `Bearer ${studentToken}`);

    expect(readRes.status).toBe(200);

    const listRes = await request(app)
      .get('/api/v1/announcements')
      .set('Authorization', `Bearer ${studentToken}`);

    expect(listRes.status).toBe(200);
    const ann = listRes.body.data.find(a => a._id === annId);
    expect(ann).toBeDefined();
    expect(ann.isRead).toBe(true);

    // Clean up
    await User.deleteOne({ email: 'testadmin3@ccms.edu' });
    await Announcement.findByIdAndDelete(annId);
    await AnnouncementRead.deleteMany({ announcement: annId });
  });

  test('TEST-08: Audit logs and security dashboard summary', async () => {
    const adminUser = await User.create({
      email: 'testadmin4@ccms.edu',
      password: await hashPassword('SecurePassword123!'),
      role: 'admin',
      accountStatus: 'active',
      activatedAt: new Date(),
      profileId: new mongoose.Types.ObjectId(),
    });

    const adminLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'testadmin4@ccms.edu',
      password: 'SecurePassword123!',
    });
    const adminToken = adminLogin.body.data.accessToken;

    const auditRes = await request(app)
      .get('/api/v1/audit-logs')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(auditRes.status).toBe(200);
    expect(auditRes.body.success).toBe(true);
    expect(auditRes.body.data.logs).toBeDefined();

    const summaryRes = await request(app)
      .get('/api/v1/audit-logs/dashboard/summary')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(summaryRes.status).toBe(200);
    expect(summaryRes.body.success).toBe(true);
    expect(summaryRes.body.data.metrics).toBeDefined();
    expect(summaryRes.body.data.metrics.totalEvents).toBeGreaterThanOrEqual(0);

    // Clean up
    await User.deleteOne({ email: 'testadmin4@ccms.edu' });
  });

  test('TEST-10: Faculty creation with valid EMP employeeId and invalid format rejection', async () => {
    const adminUser = await User.create({
      email: 'testadmin5@ccms.edu',
      password: await hashPassword('SecurePassword123!'),
      role: 'admin',
      accountStatus: 'active',
      activatedAt: new Date(),
      profileId: new mongoose.Types.ObjectId(),
    });

    const adminLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'testadmin5@ccms.edu',
      password: 'SecurePassword123!',
    });
    const adminToken = adminLogin.body.data.accessToken;

    const dept = await Department.create({
      departmentCode: 'FTEST',
      name: 'Faculty Test Dept',
    });

    // 1. Attempt invalid employeeId format (e.g. FAC5001)
    const invalidRes = await request(app)
      .post('/api/v1/faculty')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        employeeId: 'FAC5001',
        name: 'Invalid ID Faculty',
        email: 'invalid.fac@nexora.edu',
        departmentId: dept._id,
        designation: 'Professor',
      });

    expect(invalidRes.status).toBe(400);
    expect(invalidRes.body.success).toBe(false);

    // 2. Attempt valid employeeId format (EMP5001)
    const validRes = await request(app)
      .post('/api/v1/faculty')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        employeeId: 'EMP5001',
        name: 'Valid ID Faculty',
        email: 'valid.fac@nexora.edu',
        departmentId: dept._id,
        designation: 'Professor',
      });

    expect(validRes.status).toBe(201);
    expect(validRes.body.success).toBe(true);
    expect(validRes.body.data.faculty.employeeId).toBe('EMP5001');

    // Clean up
    await User.deleteOne({ email: 'testadmin5@ccms.edu' });
    await User.deleteOne({ email: 'valid.fac@nexora.edu' });
    await Department.findByIdAndDelete(dept._id);
    await Faculty.deleteOne({ employeeId: 'EMP5001' });
  });

  test('TEST-11: Regenerate activation invitation for existing pending faculty EMP0001', async () => {
    const adminUser = await User.create({
      email: 'testadmin6@ccms.edu',
      password: await hashPassword('SecurePassword123!'),
      role: 'admin',
      accountStatus: 'active',
      activatedAt: new Date(),
      profileId: new mongoose.Types.ObjectId(),
    });

    const adminLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'testadmin6@ccms.edu',
      password: 'SecurePassword123!',
    });
    const adminToken = adminLogin.body.data.accessToken;

    const dept = await Department.create({
      departmentCode: 'RTEST',
      name: 'Resend Test Dept',
    });

    const facultyUser = await User.create({
      email: 'anishsharma@nexora.edu',
      role: 'faculty',
      accountStatus: 'pending_activation',
      profileId: new mongoose.Types.ObjectId(),
    });

    const faculty = await Faculty.create({
      _id: facultyUser.profileId,
      employeeId: 'EMP0001',
      fullName: 'Dr. Anish Sharma',
      department: dept._id,
      designation: 'Professor',
      userId: facultyUser._id,
    });

    // Request fresh activation invitation
    const resendRes = await request(app)
      .post(`/api/v1/faculty/${faculty._id}/resend-invitation`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(resendRes.status).toBe(200);
    expect(resendRes.body.success).toBe(true);
    expect(resendRes.body.data.activationToken).toBeDefined();

    const newTokensCount = await Invitation.countDocuments({ userId: facultyUser._id, type: 'activation', used: false });
    expect(newTokensCount).toBe(1);

    // Clean up
    await User.deleteMany({ email: { $in: ['testadmin6@ccms.edu', 'anishsharma@nexora.edu'] } });
    await Department.findByIdAndDelete(dept._id);
    await Faculty.deleteOne({ employeeId: 'EMP0001' });
    await Invitation.deleteMany({ userId: facultyUser._id });
  });
});
