import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Plus, Search, CheckCircle, XCircle, ArrowUpRight, Filter } from 'lucide-react';
import api from '../../services/api';

/**
 * Subjects Directory Management Component
 * Updated to remove the redundant department dropdown filter.
 */
const SubjectsPage = () => {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Filters (departmentId removed; filtering is handled by courses)
  const [courseId, setCourseId] = useState('');
  const [semester, setSemester] = useState('');
  const [subjectType, setSubjectType] = useState('');

  useEffect(() => {
    fetchMetadata();
    fetchSubjects();
  }, [courseId, semester, subjectType]);

  const fetchMetadata = async () => {
    try {
      const courseRes = await api.get('/courses');
      setCourses(courseRes.data.data || []);
    } catch (err) {
      console.error('Failed to fetch metadata:', err);
    }
  };

  const fetchSubjects = async () => {
    setLoading(true);
    try {
      let query = '/subjects?';
      if (courseId) query += `courseId=${courseId}&`;
      if (semester) query += `semester=${semester}&`;
      if (subjectType) query += `subjectType=${subjectType}&`;

      const response = await api.get(query);
      setSubjects(response.data.data || []);
    } catch (err) {
      console.error('Failed to fetch subjects:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (id) => {
    try {
      await api.patch(`/subjects/${id}/toggle-active`);
      fetchSubjects();
    } catch (err) {
      console.error('Failed to toggle subject status:', err);
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  const filteredSubjects = subjects.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.subjectCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.department?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Statistics
  const totalSubjects = subjects.length;
  const mandatoryCount = subjects.filter(s => s.subjectType === 'Mandatory').length;
  const electiveCount = subjects.filter(s => s.subjectType === 'Elective').length;
  const activeCount = subjects.filter(s => s.isActive).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Academic Subjects</h1>
          <p className="text-sm text-slate-500 mt-1">Manage institutional semester subjects, mandatory & elective modules.</p>
        </div>
        <button
          onClick={() => navigate('/admin/subjects/new')}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-lg shadow-blue-500/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create Subject
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Subjects</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{totalSubjects}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <BookOpen className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Mandatory</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{mandatoryCount}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Elective</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{electiveCount}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <Filter className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Status</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{activeCount}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="relative flex-1 w-full max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by subject name, code, or department..."
              className="block w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            {/* Department dropdown removed as requested */}

            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white text-slate-700 font-medium cursor-pointer"
            >
              <option value="">All Courses & Programs</option>
              {courses.map(c => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>

            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white text-slate-700 font-medium cursor-pointer"
            >
              <option value="">All Semesters</option>
              {[1,2,3,4,5,6,7,8].map(s => (
                <option key={s} value={s}>Semester {s}</option>
              ))}
            </select>

            <select
              value={subjectType}
              onChange={(e) => setSubjectType(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white text-slate-700 font-medium cursor-pointer"
            >
              <option value="">All Types</option>
              <option value="Mandatory">Mandatory</option>
              <option value="Elective">Elective</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-4 px-6">Subject Code & Name</th>
                <th className="py-4 px-6">Department</th>
                <th className="py-4 px-6">Degree Programme</th>
                <th className="py-4 px-6">Semester</th>
                <th className="py-4 px-6">Type</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-500">Loading subjects directory...</td>
                </tr>
              ) : filteredSubjects.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-500">
                    <div className="max-w-xs mx-auto py-4">
                      <p className="font-semibold text-slate-700 text-base">No academic subjects found.</p>
                      <p className="text-xs text-slate-400 mt-1">Try adjusting your filters or create a new subject.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredSubjects.map((sub) => (
                  <tr key={sub._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-semibold text-slate-900">{sub.name}</div>
                      <div className="text-xs font-mono text-slate-500 mt-0.5">{sub.subjectCode}</div>
                    </td>
                    <td className="py-4 px-6 text-slate-700 font-medium">
                      {sub.department?.name || 'Department'}
                    </td>
                    <td className="py-4 px-6 text-slate-600">
                      {sub.course?.name || 'Degree Programme'}
                    </td>
                    <td className="py-4 px-6 text-slate-600 font-medium">
                      Sem {sub.semester}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        sub.subjectType === 'Mandatory'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : 'bg-purple-50 text-purple-700 border border-purple-200'
                      }`}>
                        {sub.subjectType} {sub.electiveGroup && `(${sub.electiveGroup})`}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                        sub.isActive
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}>
                        {sub.isActive ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                        {sub.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => handleToggleActive(sub._id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                          sub.isActive
                            ? 'bg-rose-50 hover:bg-rose-100 text-rose-700'
                            : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {sub.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SubjectsPage;
