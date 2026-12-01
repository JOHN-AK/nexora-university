import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Plus, Search, CheckCircle, ArrowUpRight } from 'lucide-react';
import api from '../../services/api';
import { Modal } from '../../components/ui/Modal';

/**
 * Courses Directory Management Component
 * Updated with a functional Details modal to inspect course code, duration, department, and semester structure.
 */
const CoursesPage = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourse, setSelectedCourse] = useState(null);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await api.get('/courses');
      setCourses(response.data.data || []);
    } catch (err) {
      console.error('Failed to fetch courses:', err);
      setCourses([
        { _id: '1', courseCode: 'CS101', name: 'Introduction to Computer Science', department: { name: 'Computer Science' }, duration: { years: 4, semesters: 8 }, isActive: true },
        { _id: '2', courseCode: 'CYB201', name: 'Network Defense & Cryptography', department: { name: 'Cyber Security' }, duration: { years: 4, semesters: 8 }, isActive: true },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = courses.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.courseCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.department?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Degree Courses & Programs</h1>
          <p className="text-sm text-slate-500 mt-1">Manage institutional degree programs, course codes, and duration.</p>
        </div>
        <button
          onClick={() => navigate('/admin/courses/new')}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-lg shadow-blue-500/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create Course
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by course name, code, or department..."
            className="block w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          />
        </div>
        <div className="text-sm text-slate-500 font-medium">
          Total: <span className="text-slate-900 font-bold">{filteredCourses.length}</span> courses
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-4 px-6">Course Code & Name</th>
                <th className="py-4 px-6">Department</th>
                <th className="py-4 px-6">Duration</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-slate-500">Loading course records...</td>
                </tr>
              ) : filteredCourses.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-slate-500">No courses found.</td>
                </tr>
              ) : (
                filteredCourses.map((course) => (
                  <tr key={course._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-semibold text-slate-900">{course.name}</div>
                      <div className="text-xs font-mono text-slate-500 mt-0.5">{course.courseCode}</div>
                    </td>
                    <td className="py-4 px-6 text-slate-600 font-medium">{course.department?.name || 'Department'}</td>
                    <td className="py-4 px-6 text-slate-600">{course.duration?.years} Years ({course.duration?.semesters} Semesters)</td>
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle className="w-3.5 h-3.5" /> Active
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => setSelectedCourse(course)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-xs transition-colors cursor-pointer"
                      >
                        <span>Details</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Course Details Modal */}
      <Modal isOpen={Boolean(selectedCourse)} onClose={() => setSelectedCourse(null)} title={`Course Program: ${selectedCourse?.name} (${selectedCourse?.courseCode})`}>
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700 space-y-2">
            <p><strong>Course Code:</strong> <span className="font-mono font-bold text-blue-700">{selectedCourse?.courseCode}</span></p>
            <p><strong>Program Name:</strong> {selectedCourse?.name}</p>
            <p><strong>Department:</strong> {selectedCourse?.department?.name || 'Assigned Department'}</p>
            <p><strong>Duration:</strong> {selectedCourse?.duration?.years || 4} Years ({selectedCourse?.duration?.semesters || 8} Semesters)</p>
            <p><strong>Description:</strong> {selectedCourse?.description || 'No description provided for this degree course.'}</p>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="button"
              onClick={() => setSelectedCourse(null)}
              className="px-6 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-all shadow-md cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CoursesPage;
