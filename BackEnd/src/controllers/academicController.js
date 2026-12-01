import Department from '../models/Department.js';
import Course from '../models/Course.js';
import Subject from '../models/Subject.js';
import Faculty from '../models/Faculty.js';
import {
  successResponse,
  errorResponse,
  notFoundResponse,
  validationErrorResponse,
  serverErrorResponse,
} from '../utils/response.js';

/**
 * Academic Controller
 * Handles departments, courses, and subjects
 */

// Departments
export const listDepartments = async (req, res) => {
  try {
    const departments = await Department.find({ isActive: true })
      .populate('headOfDepartment', 'fullName employeeId designation')
      .sort({ departmentCode: 1 });
    return successResponse(res, 200, 'Departments retrieved', departments);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

export const createDepartment = async (req, res) => {
  try {
    const { departmentCode, name, description, headOfDepartment } = req.body;
    if (!departmentCode || !name) {
      return validationErrorResponse(res, [
        { field: 'required', message: 'departmentCode and name are required' },
      ]);
    }

    const dept = await Department.create({
      departmentCode: departmentCode.toUpperCase(),
      name,
      description,
      headOfDepartment: headOfDepartment || undefined,
    });
    return successResponse(res, 201, 'Department created', dept);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

export const updateDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, headOfDepartment, isActive } = req.body;

    const department = await Department.findById(id);
    if (!department) {
      return notFoundResponse(res, 'Department');
    }

    if (name) department.name = name;
    if (description !== undefined) department.description = description;
    if (headOfDepartment !== undefined) {
      if (headOfDepartment) {
        const faculty = await Faculty.findById(headOfDepartment);
        if (!faculty) {
          return notFoundResponse(res, 'Faculty member for HOD');
        }
        department.headOfDepartment = headOfDepartment;
      } else {
        department.headOfDepartment = null;
      }
    }
    if (isActive !== undefined) department.isActive = isActive;

    await department.save();
    const updated = await Department.findById(id).populate('headOfDepartment', 'fullName employeeId designation');

    return successResponse(res, 200, 'Department updated successfully', updated);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

// Courses
export const listCourses = async (req, res) => {
  try {
    const filter = { isActive: true };
    if (req.query.departmentId) {
      filter.department = req.query.departmentId;
    }

    const courses = await Course.find(filter)
      .populate('department', 'departmentCode name')
      .sort({ courseCode: 1 });
    return successResponse(res, 200, 'Courses retrieved', courses);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

export const createCourse = async (req, res) => {
  try {
    const { courseCode, name, description, departmentId, duration } = req.body;
    if (!courseCode || !name || !departmentId || !duration) {
      return validationErrorResponse(res, [
        { field: 'required', message: 'courseCode, name, departmentId, and duration are required' },
      ]);
    }

    const dept = await Department.findById(departmentId);
    if (!dept) {
      return notFoundResponse(res, 'Department');
    }

    const course = await Course.create({
      courseCode: courseCode.toUpperCase(),
      name,
      description,
      department: departmentId,
      duration,
    });
    return successResponse(res, 201, 'Course created', course);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

// Subjects
export const listSubjects = async (req, res) => {
  try {
    const filter = {};
    if (req.query.departmentId) filter.department = req.query.departmentId;
    if (req.query.courseId) filter.course = req.query.courseId;
    if (req.query.semester) filter.semester = Number(req.query.semester);

    const subjects = await Subject.find(filter)
      .populate('department', 'departmentCode name')
      .populate('course', 'courseCode name')
      .sort({ semester: 1, subjectCode: 1 });
    return successResponse(res, 200, 'Subjects retrieved', subjects);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

export const getSubjectById = async (req, res) => {
  try {
    const { id } = req.params;
    const subject = await Subject.findById(id)
      .populate('department', 'departmentCode name')
      .populate('course', 'courseCode name');

    if (!subject) {
      return notFoundResponse(res, 'Subject');
    }
    return successResponse(res, 200, 'Subject retrieved', subject);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

export const createSubject = async (req, res) => {
  try {
    const { subjectCode, name, departmentId, courseId, semester, subjectType, electiveGroup, description, credits } = req.body;

    if (!subjectCode || !name || !departmentId || !courseId || !semester || !subjectType || !credits) {
      return validationErrorResponse(res, [
        { field: 'required', message: 'subjectCode, name, departmentId, courseId, semester, subjectType, and credits are required' },
      ]);
    }

    const subject = await Subject.create({
      subjectCode: subjectCode.toUpperCase(),
      name,
      department: departmentId,
      course: courseId,
      semester: Number(semester),
      subjectType,
      electiveGroup: electiveGroup || '',
      description: description || '',
      credits: Number(credits),
    });

    return successResponse(res, 201, 'Subject created successfully', subject);
  } catch (error) {
    if (error.code === 11000) {
      return errorResponse(res, 409, 'Subject code already exists', 'DUPLICATE_SUBJECT');
    }
    return serverErrorResponse(res, error);
  }
};

export const updateSubject = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const subject = await Subject.findById(id);
    if (!subject) {
      return notFoundResponse(res, 'Subject');
    }

    Object.keys(updates).forEach(key => {
      if (updates[key] !== undefined) {
        subject[key] = updates[key];
      }
    });

    await subject.save();
    return successResponse(res, 200, 'Subject updated successfully', subject);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

export const toggleSubjectActive = async (res, req) => {
  try {
    const { id } = req.params;
    const subject = await Subject.findById(id);
    if (!subject) {
      return notFoundResponse(res, 'Subject');
    }
    subject.isActive = !subject.isActive;
    await subject.save();
    return successResponse(res, 200, 'Subject status toggled successfully', subject);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};
