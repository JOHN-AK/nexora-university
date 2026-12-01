import mongoose from 'mongoose';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Faculty from '../models/Faculty.js';
import Department from '../models/Department.js';
import Course from '../models/Course.js';
import Invitation from '../models/Invitation.js';
import { generateSecureToken, hashToken } from '../utils/token.js';
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  serverErrorResponse,
} from '../utils/response.js';
import { logAccountCreated } from '../services/auditService.js';

/**
 * Helper: Parse CSV text into array of objects using comma delimiter and basic quote handling
 */
const parseCSV = (text) => {
  const lines = text.split(/\r\n|\n/).filter(line => line.trim().length > 0);
  if (lines.length === 0) return { headers: [], rows: [] };

  const parseLine = (line) => {
    const result = [];
    let curVal = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(curVal.trim().replace(/^"|"$/g, ''));
        curVal = '';
      } else {
        curVal += char;
      }
    }
    result.push(curVal.trim().replace(/^"|"$/g, ''));
    return result;
  };

  const headers = parseLine(lines[0]).map(h => h.trim().toLowerCase());
  const rows = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseLine(lines[i]);
    const rowObj = {};
    headers.forEach((h, idx) => {
      rowObj[h] = values[idx] || '';
    });
    rows.push(rowObj);
  }

  return { headers, rows };
};

/**
 * Bulk Import Preview & Validation (Admin only)
 */
export const previewBulkImport = async (req, res) => {
  try {
    const { csvData, importType } = req.body;
    if (!csvData || !['student', 'faculty'].includes(importType)) {
      return validationErrorResponse(res, [
        { field: 'required', message: 'csvData and valid importType ("student" or "faculty") are required' },
      ]);
    }

    const { headers, rows } = parseCSV(csvData);
    if (rows.length === 0) {
      return errorResponse(res, 400, 'CSV file is empty or contains no data rows', 'EMPTY_CSV');
    }

    // Fetch existing departments and courses for reference validation
    const [departments, courses] = await Promise.all([
      Department.find({}),
      Course.find({}),
    ]);

    const deptMap = new Map(departments.map(d => [d.name.toLowerCase(), d._id]));
    const deptCodeMap = new Map(departments.map(d => [d.departmentCode.toLowerCase(), d._id]));
    const courseMap = new Map(courses.map(c => [c.name.toLowerCase(), c._id]));
    const courseCodeMap = new Map(courses.map(c => [c.courseCode.toLowerCase(), c._id]));

    const validatedRows = [];
    const seenEmails = new Set();
    const seenIdentifiers = new Set();

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const errors = [];
      const rowNum = i + 1;

      if (importType === 'student') {
        const studentId = r.studentid || r.id || '';
        const name = r.name || r.fullname || '';
        const email = r.email || '';
        const deptName = r.department || '';
        const courseName = r.course || r.program || '';
        const academicYear = r.academicyear || r.year || '1';
        const semester = r.semester || '1';

        if (!studentId) errors.push('Missing Student ID');
        if (!name) errors.push('Missing Full Name');
        if (!email || !/^\S+@\S+\.\S+$/.test(email)) errors.push('Invalid or missing Email');
        if (!deptName) errors.push('Missing Department');
        if (!courseName) errors.push('Missing Course/Program');

        // Check duplicate email in batch
        if (email) {
          const lowerEmail = email.toLowerCase();
          if (seenEmails.has(lowerEmail)) errors.push('Duplicate email in CSV batch');
          seenEmails.add(lowerEmail);
        }

        // Check duplicate studentId in batch
        if (studentId) {
          if (seenIdentifiers.has(studentId)) errors.push('Duplicate Student ID in CSV batch');
          seenIdentifiers.add(studentId);
        }

        // Validate department reference
        let deptId = deptMap.get(deptName.toLowerCase()) || deptCodeMap.get(deptName.toLowerCase());
        if (!deptId && deptName) {
          errors.push(`Department "${deptName}" not found in database`);
        }

        // Validate course reference
        let courseId = courseMap.get(courseName.toLowerCase()) || courseCodeMap.get(courseName.toLowerCase());
        if (!courseId && courseName) {
          errors.push(`Course "${courseName}" not found in database`);
        }

        validatedRows.push({
          rowNumber: rowNum,
          data: { studentId, name, email, department: deptName, departmentId: deptId, course: courseName, courseId, academicYear: Number(academicYear) || 1, semester: Number(semester) || 1 },
          isValid: errors.length === 0,
          errors,
        });

      } else {
        // Faculty
        const employeeId = r.employeeid || r.id || '';
        const name = r.name || r.fullname || '';
        const email = r.email || '';
        const deptName = r.department || '';
        const designation = r.designation || 'Lecturer';

        if (!employeeId) errors.push('Missing Employee ID');
        if (!name) errors.push('Missing Full Name');
        if (!email || !/^\S+@\S+\.\S+$/.test(email)) errors.push('Invalid or missing Email');
        if (!deptName) errors.push('Missing Department');
        if (!designation) errors.push('Missing Designation');

        if (email) {
          const lowerEmail = email.toLowerCase();
          if (seenEmails.has(lowerEmail)) errors.push('Duplicate email in CSV batch');
          seenEmails.add(lowerEmail);
        }

        if (employeeId) {
          if (seenIdentifiers.has(employeeId)) errors.push('Duplicate Employee ID in CSV batch');
          seenIdentifiers.add(employeeId);
        }

        let deptId = deptMap.get(deptName.toLowerCase()) || deptCodeMap.get(deptName.toLowerCase());
        if (!deptId && deptName) {
          errors.push(`Department "${deptName}" not found in database`);
        }

        validatedRows.push({
          rowNumber: rowNum,
          data: { employeeId, name, email, department: deptName, departmentId: deptId, designation },
          isValid: errors.length === 0,
          errors,
        });
      }
    }

    const validCount = validatedRows.filter(r => r.isValid).length;
    const invalidCount = validatedRows.length - validCount;

    return successResponse(res, 200, 'CSV preview generated successfully', {
      totalRows: validatedRows.length,
      validRows: validCount,
      invalidRows: invalidCount,
      rows: validatedRows,
    });
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * Execute Bulk CSV Import (Admin only)
 */
export const executeBulkImport = async (req, res) => {
  try {
    const { rows, importType } = req.body;
    if (!Array.isArray(rows) || !['student', 'faculty'].includes(importType)) {
      return validationErrorResponse(res, [
        { field: 'required', message: 'Valid rows array and importType are required' },
      ]);
    }

    let successCount = 0;
    let failureCount = 0;
    const failedRows = [];

    for (const item of rows) {
      if (!item.isValid || !item.data) {
        failureCount++;
        failedRows.push({ rowNumber: item.rowNumber, error: 'Row marked invalid during preview' });
        continue;
      }

      const d = item.data;
      const session = await mongoose.startSession();
      session.startTransaction();

      try {
        // Check database for existing email or identifier
        const emailExists = await User.findOne({ email: d.email.toLowerCase() }).session(session);
        if (emailExists) {
          await session.abortTransaction();
          session.endSession();
          failureCount++;
          failedRows.push({ rowNumber: item.rowNumber, error: `Email ${d.email} already exists in database` });
          continue;
        }

        if (importType === 'student') {
          const idExists = await Student.findOne({ studentId: d.studentId }).session(session);
          if (idExists) {
            await session.abortTransaction();
            session.endSession();
            failureCount++;
            failedRows.push({ rowNumber: item.rowNumber, error: `Student ID ${d.studentId} already exists in database` });
            continue;
          }

          const studentProfileId = new mongoose.Types.ObjectId();
          const userId = new mongoose.Types.ObjectId();

          const student = new Student({
            _id: studentProfileId,
            studentId: d.studentId,
            fullName: d.name,
            department: d.departmentId,
            course: d.courseId,
            academicYear: d.academicYear,
            semester: d.semester,
            userId,
          });
          await student.save({ session });

          const user = new User({
            _id: userId,
            email: d.email.toLowerCase(),
            role: 'student',
            accountStatus: 'pending_activation',
            profileId: studentProfileId,
          });
          await user.save({ session });

          const rawToken = generateSecureToken();
          const tokenHash = hashToken(rawToken);

          await Invitation.create([{
            userId: user._id,
            type: 'activation',
            tokenHash,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            requestedFrom: { ipAddress: req.ip, userAgent: req.get('user-agent') },
          }], { session });

          await session.commitTransaction();
          session.endSession();

          await logAccountCreated(req.user, user, student, req);
          successCount++;

        } else {
          // Faculty
          const idExists = await Faculty.findOne({ employeeId: d.employeeId }).session(session);
          if (idExists) {
            await session.abortTransaction();
            session.endSession();
            failureCount++;
            failedRows.push({ rowNumber: item.rowNumber, error: `Employee ID ${d.employeeId} already exists in database` });
            continue;
          }

          const facultyProfileId = new mongoose.Types.ObjectId();
          const userId = new mongoose.Types.ObjectId();

          const faculty = new Faculty({
            _id: facultyProfileId,
            employeeId: d.employeeId,
            fullName: d.name,
            department: d.departmentId,
            designation: d.designation,
            userId,
          });
          await faculty.save({ session });

          const user = new User({
            _id: userId,
            email: d.email.toLowerCase(),
            role: 'faculty',
            accountStatus: 'pending_activation',
            profileId: facultyProfileId,
          });
          await user.save({ session });

          const rawToken = generateSecureToken();
          const tokenHash = hashToken(rawToken);

          await Invitation.create([{
            userId: user._id,
            type: 'activation',
            tokenHash,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            requestedFrom: { ipAddress: req.ip, userAgent: req.get('user-agent') },
          }], { session });

          await session.commitTransaction();
          session.endSession();

          await logAccountCreated(req.user, user, faculty, req);
          successCount++;
        }

      } catch (rowError) {
        if (session.inTransaction()) {
          await session.abortTransaction();
        }
        session.endSession();
        failureCount++;
        failedRows.push({ rowNumber: item.rowNumber, error: rowError.message || 'Database transaction error' });
      }
    }

    return successResponse(res, 200, 'Bulk CSV import executed', {
      totalProcessed: rows.length,
      successCount,
      failureCount,
      failedRows,
    });
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};
