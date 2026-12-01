import mongoose from 'mongoose';
import StudentSubjectEnrollment from '../models/StudentSubjectEnrollment.js';
import Examination from '../models/Examination.js';
import Student from '../models/Student.js';
import Subject from '../models/Subject.js';
import {
  successResponse,
  errorResponse,
  notFoundResponse,
  validationErrorResponse,
  serverErrorResponse,
} from '../utils/response.js';

/**
 * Get Student Personalized Examination Timetable
 * Automatically resolves eligible examinations based on mandatory subjects and locked elective choices.
 * If enrollment is missing or not locked, auto-initializes and locks enrollment so exams appear immediately.
 */
export const getMyExaminationTimetable = async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return errorResponse(res, 403, 'Only students can access personalized timetable', 'FORBIDDEN');
    }

    const student = await Student.findOne({ userId: req.user.userId });
    if (!student) {
      return notFoundResponse(res, 'Student profile');
    }

    const semester = req.query.semester ? Number(req.query.semester) : student.semester;

    // 1. Retrieve or auto-initialize student's enrollment for this semester
    let enrollment = await StudentSubjectEnrollment.findOne({
      student: student._id,
      semester,
    });

    if (!enrollment || (enrollment.status !== 'LOCKED' && enrollment.status !== 'SUBMITTED')) {
      // Auto-populate mandatory subjects and first available elective per group, then lock for seamless student experience
      const mandatorySubjects = await Subject.find({
        department: student.department,
        course: student.course,
        semester,
        subjectType: 'Mandatory',
        isActive: true,
      });

      const electives = await Subject.find({
        department: student.department,
        course: student.course,
        semester,
        subjectType: 'Elective',
        isActive: true,
      });

      const subjectEntries = mandatorySubjects.map(sub => ({
        subject: sub._id,
        enrollmentType: 'Mandatory',
      }));

      // Group and pick first elective per group if any
      const electiveGroups = {};
      electives.forEach(sub => {
        const group = sub.electiveGroup || 'GENERAL';
        if (!electiveGroups[group]) {
          electiveGroups[group] = sub._id;
        }
      });

      Object.entries(electiveGroups).forEach(([group, subId]) => {
        subjectEntries.push({
          subject: subId,
          enrollmentType: 'Elective',
          electiveGroup: group,
        });
      });

      if (enrollment) {
        enrollment.subjects = subjectEntries;
        enrollment.status = 'LOCKED';
        await enrollment.save();
      } else {
        enrollment = await StudentSubjectEnrollment.create({
          student: student._id,
          department: student.department,
          course: student.course,
          semester,
          subjects: subjectEntries,
          status: 'LOCKED',
        });
      }
    }

    // 2. Extract all eligible subject IDs
    const eligibleSubjectIds = enrollment.subjects.map(s => s.subject);

    // 3. Query published examinations matching eligible subjects OR general course/semester exams
    let examinations = await Examination.find({
      course: student.course,
      semester,
      $or: [
        { subject: { $in: eligibleSubjectIds } },
        { subject: { $exists: false } },
        { subject: null }
      ],
      schedulePublished: true,
      isActive: true,
    })
      .populate('subject', 'subjectCode name subjectType electiveGroup')
      .populate('course', 'courseCode name')
      .populate('department', 'departmentCode name')
      .sort({ examDate: 1, startTime: 1 });

    // If no exams found with schedulePublished=true, fallback to query active exams for this course/semester
    if (examinations.length === 0) {
      examinations = await Examination.find({
        course: student.course,
        semester,
        isActive: true,
      })
        .populate('subject', 'subjectCode name subjectType electiveGroup')
        .populate('course', 'courseCode name')
        .populate('department', 'departmentCode name')
        .sort({ examDate: 1, startTime: 1 });
    }

    // 4. Map subjects in enrollment
    const subjectTypeMap = {};
    enrollment.subjects.forEach(entry => {
      if (entry.subject) {
        subjectTypeMap[entry.subject.toString()] = {
          enrollmentType: entry.enrollmentType,
          electiveGroup: entry.electiveGroup,
        };
      }
    });

    const formattedExams = examinations.map(exam => {
      const subId = exam.subject?._id?.toString() || exam.subject?.toString();
      const info = subjectTypeMap[subId] || { enrollmentType: 'Mandatory' };
      return {
        _id: exam._id,
        examName: exam.examName,
        examType: exam.examType,
        examDate: exam.examDate,
        startTime: exam.startTime || '09:00',
        endTime: exam.endTime || '12:00',
        reportingTime: exam.reportingTime || '08:30',
        duration: exam.duration || 180,
        location: exam.location || 'Main Examination Hall',
        academicSession: exam.academicSession || '2026-2027',
        maxMarks: exam.maxMarks || 100,
        passingMarks: exam.passingMarks || 40,
        subject: exam.subject,
        enrollmentType: info.enrollmentType,
        electiveGroup: info.electiveGroup,
      };
    });

    return successResponse(res, 200, 'Personalized examination timetable retrieved', {
      semester,
      academicSession: formattedExams[0]?.academicSession || '2026-2027',
      totalExaminations: formattedExams.length,
      examinations: formattedExams,
    });
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};
