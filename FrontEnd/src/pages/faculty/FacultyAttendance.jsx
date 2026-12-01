import React, { useState, useEffect } from 'react';
import { Calendar, CheckCircle2, Clock, Users, AlertCircle, Save, ArrowRight } from 'lucide-react';
import api from '../../services/api';

/**
 * Faculty Attendance Management Component
 * Updated to query /students endpoint instead of admin-only /admin/students route.
 */
const FacultyAttendance = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const [attendanceMap, setAttendanceMap] = useState({}); // studentId -> status
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await api.get('/attendance/faculty-courses');
        const courseList = res.data.data || [];
        setCourses(courseList);
        if (courseList.length > 0) {
          setSelectedCourseId(courseList[0]._id);
        }
      } catch (err) {
        console.error('Failed to fetch faculty courses:', err);
      } finally {
        setLoadingCourses(false);
      }
    };
    fetchCourses();
  }, []);

  useEffect(() => {
    if (selectedCourseId) {
      fetchStudentsAndExistingAttendance(selectedCourseId, selectedDate);
    }
  }, [selectedCourseId, selectedDate]);

  const fetchStudentsAndExistingAttendance = async (courseId, date) => {
    setLoadingStudents(true);
    setError('');
    try {
      // Fetch students via /students endpoint accessible to faculty & admins
      const studentRes = await api.get('/students');
      const data = studentRes.data.data;
      const studentList = data?.students || data || [];
      setStudents(studentList);

      // Initialize map with default 'present'
      const initialMap = {};
      studentList.forEach(s => {
        initialMap[s._id] = 'present';
      });

      // Fetch existing attendance for this course & date if any
      const attRes = await api.get(`/attendance?courseId=${courseId}&startDate=${date}&endDate=${date}`);
      const existingRecords = attRes.data.data?.records || [];
      existingRecords.forEach(rec => {
        if (rec.student?._id) {
          initialMap[rec.student._id] = rec.status;
        }
      });

      setAttendanceMap(initialMap);
    } catch (err) {
      console.error('Failed to load students for attendance:', err);
      setError('Failed to load student list.');
    } finally {
      setLoadingStudents(false);
    }
  };

  const handleStatusChange = (studentId, status) => {
    setAttendanceMap(prev => ({ ...prev, [studentId]: status }));
  };

  const handleMarkAll = (status) => {
    const updated = {};
    students.forEach(s => {
      updated[s._id] = status;
    });
    setAttendanceMap(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccessMessage('');

    try {
      const records = Object.entries(attendanceMap).map(([studentId, status]) => ({
        studentId,
        status,
        remarks: '',
      }));

      await api.post('/attendance', {
        courseId: selectedCourseId,
        date: selectedDate,
        records,
      });

      setSuccessMessage('Attendance successfully recorded and saved.');
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save attendance records.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Mark Class Attendance</h1>
        <p className="text-sm text-slate-500 mt-1">Select your assigned course and date to record daily student attendance.</p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700 font-medium flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-700 font-medium flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Select Course</label>
          <select
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            disabled={loadingCourses}
            className="block w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-white text-slate-700 font-medium cursor-pointer"
          >
            {courses.length === 0 ? (
              <option value="">No assigned courses found</option>
            ) : (
              courses.map(c => (
                <option key={c._id} value={c._id}>{c.courseCode} - {c.name} ({c.department?.name || 'Dept'})</option>
              ))
            )}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Attendance Date</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="block w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-white text-slate-700 font-medium"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => handleMarkAll('present')}
            className="flex-1 py-2.5 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Mark All Present
          </button>
          <button
            type="button"
            onClick={() => handleMarkAll('absent')}
            className="flex-1 py-2.5 px-3 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Mark All Absent
          </button>
        </div>
      </div>

      {/* Students Attendance Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-600" /> Enrolled Students ({students.length})
          </h2>
          <button
            onClick={handleSubmit}
            disabled={submitting || students.length === 0}
            className="inline-flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition-all shadow-md cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {submitting ? 'Saving...' : 'Save Attendance'}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-4 px-6">Student ID & Name</th>
                <th className="py-4 px-6">Department</th>
                <th className="py-4 px-6 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loadingStudents ? (
                <tr>
                  <td colSpan="3" className="py-12 text-center text-slate-500">Loading enrolled students...</td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan="3" className="py-12 text-center text-slate-500">No students found in directory.</td>
                </tr>
              ) : (
                students.map((student) => {
                  const currentStatus = attendanceMap[student._id] || 'present';
                  return (
                    <tr key={student._id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-4 px-6">
                        <div className="font-semibold text-slate-900">{student.fullName}</div>
                        <div className="text-xs font-mono text-slate-500 mt-0.5">{student.studentId}</div>
                      </td>
                      <td className="py-4 px-6 text-slate-600 font-medium">
                        {student.department?.name || 'Department'}
                      </td>
                      <td className="py-4 px-6 text-center">
                        <div className="inline-flex rounded-xl bg-slate-100 p-1">
                          <button
                            type="button"
                            onClick={() => handleStatusChange(student._id, 'present')}
                            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              currentStatus === 'present'
                                ? 'bg-emerald-600 text-white shadow-sm'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            Present
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStatusChange(student._id, 'absent')}
                            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              currentStatus === 'absent'
                                ? 'bg-rose-600 text-white shadow-sm'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            Absent
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStatusChange(student._id, 'late')}
                            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              currentStatus === 'late'
                                ? 'bg-amber-500 text-white shadow-sm'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            Late
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default FacultyAttendance;
