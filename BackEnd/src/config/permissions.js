/**
 * Permission Catalogue
 * Centralized RBAC permission definitions
 * Following blueprint Section 5.5
 */

const PERMISSIONS = {
  // Student management
  STUDENTS_READ: 'students.read',
  STUDENTS_CREATE: 'students.create',
  STUDENTS_UPDATE: 'students.update',
  STUDENTS_DEACTIVATE: 'students.deactivate',

  // Faculty management
  FACULTY_READ: 'faculty.read',
  FACULTY_CREATE: 'faculty.create',
  FACULTY_UPDATE: 'faculty.update',
  FACULTY_DEACTIVATE: 'faculty.deactivate',

  // Department management
  DEPARTMENTS_READ: 'departments.read',
  DEPARTMENTS_CREATE: 'departments.create',
  DEPARTMENTS_UPDATE: 'departments.update',

  // Course management
  COURSES_READ: 'courses.read',
  COURSES_CREATE: 'courses.create',
  COURSES_UPDATE: 'courses.update',

  // Enrollment management
  ENROLLMENTS_READ: 'enrollments.read',
  ENROLLMENTS_CREATE: 'enrollments.create',
  ENROLLMENTS_UPDATE: 'enrollments.update',

  // Attendance
  ATTENDANCE_READ: 'attendance.read',
  ATTENDANCE_MARK: 'attendance.mark',
  ATTENDANCE_CORRECT: 'attendance.correct',

  // Examinations
  EXAMINATIONS_READ: 'examinations.read',
  EXAMINATIONS_MANAGE: 'examinations.manage',

  // Results
  RESULTS_READ: 'results.read',
  RESULTS_ENTER: 'results.enter',
  RESULTS_UPDATE: 'results.update',
  RESULTS_PUBLISH: 'results.publish',

  // Fees
  FEES_READ: 'fees.read',
  FEES_MANAGE: 'fees.manage',

  // Announcements
  ANNOUNCEMENTS_READ: 'announcements.read',
  ANNOUNCEMENTS_CREATE: 'announcements.create',
  ANNOUNCEMENTS_UPDATE: 'announcements.update',

  // Timetable
  TIMETABLE_READ: 'timetable.read',
  TIMETABLE_MANAGE: 'timetable.manage',

  // Security and administration
  PERMISSIONS_MANAGE: 'permissions.manage',
  AUDIT_LOGS_READ: 'auditlogs.read',
  ACCOUNTS_IMPORT: 'accounts.import',
};

/**
 * Role-to-Permission mapping
 * Defines what permissions each role has
 */
const ROLE_PERMISSIONS = {
  admin: [
    PERMISSIONS.STUDENTS_READ,
    PERMISSIONS.STUDENTS_CREATE,
    PERMISSIONS.STUDENTS_UPDATE,
    PERMISSIONS.STUDENTS_DEACTIVATE,
    PERMISSIONS.FACULTY_READ,
    PERMISSIONS.FACULTY_CREATE,
    PERMISSIONS.FACULTY_UPDATE,
    PERMISSIONS.FACULTY_DEACTIVATE,
    PERMISSIONS.DEPARTMENTS_READ,
    PERMISSIONS.DEPARTMENTS_CREATE,
    PERMISSIONS.DEPARTMENTS_UPDATE,
    PERMISSIONS.COURSES_READ,
    PERMISSIONS.COURSES_CREATE,
    PERMISSIONS.COURSES_UPDATE,
    PERMISSIONS.ENROLLMENTS_READ,
    PERMISSIONS.ENROLLMENTS_CREATE,
    PERMISSIONS.ENROLLMENTS_UPDATE,
    PERMISSIONS.ATTENDANCE_READ,
    PERMISSIONS.ATTENDANCE_CORRECT,
    PERMISSIONS.EXAMINATIONS_READ,
    PERMISSIONS.EXAMINATIONS_MANAGE,
    PERMISSIONS.RESULTS_READ,
    PERMISSIONS.RESULTS_PUBLISH,
    PERMISSIONS.FEES_READ,
    PERMISSIONS.FEES_MANAGE,
    PERMISSIONS.ANNOUNCEMENTS_READ,
    PERMISSIONS.ANNOUNCEMENTS_CREATE,
    PERMISSIONS.ANNOUNCEMENTS_UPDATE,
    PERMISSIONS.TIMETABLE_READ,
    PERMISSIONS.TIMETABLE_MANAGE,
    PERMISSIONS.PERMISSIONS_MANAGE,
    PERMISSIONS.AUDIT_LOGS_READ,
    PERMISSIONS.ACCOUNTS_IMPORT,
  ],

  faculty: [
    PERMISSIONS.STUDENTS_READ, // Only assigned students
    PERMISSIONS.DEPARTMENTS_READ,
    PERMISSIONS.COURSES_READ,
    PERMISSIONS.ENROLLMENTS_READ, // Only assigned classes
    PERMISSIONS.ATTENDANCE_READ,
    PERMISSIONS.ATTENDANCE_MARK,
    PERMISSIONS.EXAMINATIONS_READ,
    PERMISSIONS.RESULTS_READ,
    PERMISSIONS.RESULTS_ENTER,
    PERMISSIONS.RESULTS_UPDATE,
    PERMISSIONS.ANNOUNCEMENTS_READ,
    PERMISSIONS.ANNOUNCEMENTS_CREATE,
    PERMISSIONS.TIMETABLE_READ,
  ],

  student: [
    PERMISSIONS.DEPARTMENTS_READ,
    PERMISSIONS.COURSES_READ,
    PERMISSIONS.ENROLLMENTS_READ, // Own only
    PERMISSIONS.ATTENDANCE_READ, // Own only
    PERMISSIONS.EXAMINATIONS_READ,
    PERMISSIONS.RESULTS_READ, // Own published only
    PERMISSIONS.FEES_READ, // Own only
    PERMISSIONS.ANNOUNCEMENTS_READ,
    PERMISSIONS.TIMETABLE_READ, // Own only
  ],
};

/**
 * Check if a role has a specific permission
 * @param {string} role - User role
 * @param {string} permission - Permission to check
 * @returns {boolean}
 */
export const hasPermission = (role, permission) => {
  const permissions = ROLE_PERMISSIONS[role] || [];
  return permissions.includes(permission);
};

/**
 * Get all permissions for a role
 * @param {string} role - User role
 * @returns {Array<string>}
 */
export const getRolePermissions = (role) => {
  return ROLE_PERMISSIONS[role] || [];
};

export { PERMISSIONS, ROLE_PERMISSIONS };
