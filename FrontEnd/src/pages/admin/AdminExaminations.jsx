import React, { useState, useEffect } from 'react';
import { PlusCircle, Edit3, Search, Eye, Calendar, Filter, Lock, Unlock } from 'lucide-react';
import api from '../../services/api';

/**
 * Admin Examinations Management Component
 * Allows Admins to create, view, and manage examination schedules.
 */
const AdminExaminations = () => {
  const [examinations, setExaminations] = useState([]);
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filterCourse, setFilterCourse] = useState('');
  const [filterExamType, setFilterExamType] = useState('');
  const [filterPublished, setFilterPublished] = useState('');

  const [formData, setFormData] = useState({
    examName: '',
    examType: 'midterm',
    courseId: '',
    examDate: '',
    academicSession: '2026-2027',
    maxMarks: 100,
    passingMarks: 40,
    description: '',
  });

  useEffect(() => {
    fetchDependencies();
    fetchExaminations();
  }, []);

  useEffect(() => {
    fetchExaminations();
  }, [filterCourse, filterExamType, filterPublished]);

  const fetchDependencies = async () => {
    try {
      const [coursesRes, deptRes] = await Promise.all([
        api.get('/courses'),
        api.get('/departments'),
      ]);
      setCourses(coursesRes.data.data || []);
      setDepartments(deptRes.data.data || []);
    } catch (err) {
      console.error('Failed to load dependencies:', err);
    }
  };

  const fetchExaminations = async () => {
    setLoading(true);
    try {
      let url = '/examinations?';
      if (filterCourse) url += `courseId=${filterCourse}&`;
      if (filterExamType) url += `examType=${filterExamType}&`;
      if (filterPublished !== '') url += `isPublished=${filterPublished}&`;

      const res = await api.get(url);
      setExaminations(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch examinations:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/examinations', formData);
      setShowCreateModal(false);
      setFormData({
        examName: '',
        examType: 'midterm',
        courseId: '',
        examDate: '',
        academicSession: '2026-2027',
        maxMarks: 100,
        passingMarks: 40,
        description: '',
      });
      fetchExaminations();
    } catch (err) {
      alert('Failed to create examination: ' + (err.response?.data?.message || 'Unknown error'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Examination Management</h1>
          <p className="text-sm text-slate-500 mt-1">Schedule and manage institutional exams, mark schemes, and student results visibility.</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
        >
          <PlusCircle className="w-4 h-4" />
          Schedule New Exam
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold tracking-wider text-slate-700 uppercase mb-1">Filter by Course</label>
          <select
            value={filterCourse}
            onChange={(e) => setFilterCourse(e.target.value)}
            className="block w-full px-4 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-white"
          >
            <option value="">All Courses</option>
            {courses.map(course => (
              <option key={course._id} value={course._id}>{course.courseCode} - {course.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold tracking-wider text-slate-700 uppercase mb-1">Exam Type</label>
          <select
            value={filterExamType}
            onChange={(e) => setFilterExamType(e.target.value)}
            className="block w-full px-4 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-white"
          >
            <option value="">All Types</option>
            <option value="midterm">Midterm</option>
            <option value="final">Final</option>
            <option value="quiz">Quiz</option>
            <option value="practical">Practical</option>
            <option value="assignment">Assignment</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold tracking-wider text-slate-700 uppercase mb-1">Publication Status</label>
          <select
            value={filterPublished}
            onChange={(e) => setFilterPublished(e.target.value)}
            className="block w-full px-4 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-white"
          >
            <option value="">All Statuses</option>
            <option value="true">Published</option>
            <option value="false">Draft (Unpublished)</option>
          </select>
        </div>
      </div>

      {/* Examinations Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-4 px-6">Exam Name & Type</th>
                <th className="py-4 px-6">Course</th>
                <th className="py-4 px-6">Schedule Date</th>
                <th className="py-4 px-6">Marks Allocation</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-500">Loading examination schedules...</td>
                </tr>
              ) : examinations.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-500">No examination schedules found.</td>
                </tr>
              ) : (
                examinations.map((exam) => (
                  <tr key={exam._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-semibold text-slate-900">{exam.examName}</div>
                      <div className="text-xs text-slate-500 capitalize">{exam.examType}</div>
                    </td>
                    <td className="py-4 px-6 text-slate-700 font-medium">
                      {exam.course?.courseCode} - {exam.course?.name}
                    </td>
                    <td className="py-4 px-6 text-slate-700">
                      {new Date(exam.examDate).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6">
                      <div className="text-xs text-slate-500">Max: <span className="font-semibold text-slate-800">{exam.maxMarks}</span></div>
                      <div className="text-xs text-slate-500">Pass: <span className="font-semibold text-slate-800">{exam.passingMarks}</span></div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                        exam.isPublished
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-50 text-slate-600 border border-slate-200'
                      }`}>
                        {exam.isPublished ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                        {exam.isPublished ? 'PUBLISHED' : 'DRAFT'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-xs text-slate-500">
                      Manage via Results Portal →
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Exam Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <h2 className="text-lg font-bold text-slate-900">Schedule New Examination</h2>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Exam Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Midterm Theory Examination"
                  value={formData.examName}
                  onChange={(e) => setFormData({ ...formData, examName: e.target.value })}
                  className="block w-full px-4 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Examination Type</label>
                  <select
                    value={formData.examType}
                    onChange={(e) => setFormData({ ...formData, examType: e.target.value })}
                    className="block w-full px-4 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-white"
                  >
                    <option value="midterm">Midterm</option>
                    <option value="final">Final</option>
                    <option value="quiz">Quiz</option>
                    <option value="practical">Practical</option>
                    <option value="assignment">Assignment</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Course</label>
                  <select
                    required
                    value={formData.courseId}
                    onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                    className="block w-full px-4 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-white"
                  >
                    <option value="">Select Course</option>
                    {courses.map(course => (
                      <option key={course._id} value={course._id}>{course.courseCode} - {course.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Exam Date</label>
                  <input
                    type="date"
                    required
                    value={formData.examDate}
                    onChange={(e) => setFormData({ ...formData, examDate: e.target.value })}
                    className="block w-full px-4 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Academic Session</label>
                  <input
                    type="text"
                    required
                    value={formData.academicSession}
                    onChange={(e) => setFormData({ ...formData, academicSession: e.target.value })}
                    className="block w-full px-4 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Max Marks</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.maxMarks}
                    onChange={(e) => setFormData({ ...formData, maxMarks: Number(e.target.value) })}
                    className="block w-full px-4 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Passing Marks</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.passingMarks}
                    onChange={(e) => setFormData({ ...formData, passingMarks: Number(e.target.value) })}
                    className="block w-full px-4 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
                >
                  Schedule Exam
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminExaminations;