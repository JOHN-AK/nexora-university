import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, CheckCircle2, ArrowLeft } from 'lucide-react';
import api from '../../services/api';

/**
 * Create Subject Component
 */
const CreateSubject = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [successMessage, setSuccessMessage] = useState('');
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    subjectCode: '',
    name: '',
    departmentId: '',
    courseId: '',
    semester: 5,
    subjectType: 'Mandatory',
    description: '',
    credits: '',
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [deptRes, courseRes] = await Promise.all([
          api.get('/departments'),
          api.get('/courses'),
        ]);
        setDepartments(deptRes.data.data || []);
        setCourses(courseRes.data.data || []);

        if (deptRes.data.data?.length > 0) {
          setFormData(prev => ({ ...prev, departmentId: deptRes.data.data[0]._id }));
        }
        if (courseRes.data.data?.length > 0) {
          setFormData(prev => ({ ...prev, courseId: courseRes.data.data[0]._id }));
        }
      } catch (err) {
        console.error('Failed to fetch metadata:', err);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      await api.post('/subjects', formData);
      setSuccessMessage('Subject created successfully!');
      setTimeout(() => {
        navigate('/admin/subjects');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create subject.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/admin/subjects')}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Subjects
        </button>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
          Academic Administration
        </span>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50">
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600" /> Create Academic Subject
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Register a new semester subject, mandatory or elective module.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700 font-medium">
              {error}
            </div>
          )}

          {successMessage && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-700 font-medium flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>{successMessage}</span>
            </div>
          )}

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold tracking-wider text-slate-700 uppercase mb-1.5">
                  Subject Code (e.g. 01CC0502)
                </label>
                <input
                  type="text"
                  name="subjectCode"
                  required
                  value={formData.subjectCode}
                  onChange={handleChange}
                  placeholder="01CC0502"
                  className="block w-full px-4 py-2.5 text-sm uppercase border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold tracking-wider text-slate-700 uppercase mb-1.5">
                  Subject Name (e.g. WAS)
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="WAS"
                  className="block w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold tracking-wider text-slate-700 uppercase mb-1.5">
                  Department
                </label>
                <select
                  name="departmentId"
                  value={formData.departmentId}
                  onChange={handleChange}
                  className="block w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-white"
                >
                  {departments.map(dept => (
                    <option key={dept._id} value={dept._id}>{dept.name} ({dept.departmentCode})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold tracking-wider text-slate-700 uppercase mb-1.5">
                  Degree Programme (Course)
                </label>
                <select
                  name="courseId"
                  value={formData.courseId}
                  onChange={handleChange}
                  className="block w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-white"
                >
                  {courses.map(course => (
                    <option key={course._id} value={course._id}>{course.name} ({course.courseCode})</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold tracking-wider text-slate-700 uppercase mb-1.5">
                  Semester (1-12)
                </label>
                <input
                  type="number"
                  name="semester"
                  min={1}
                  max={12}
                  required
                  value={formData.semester}
                  onChange={handleChange}
                  className="block w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold tracking-wider text-slate-700 uppercase mb-1.5">
                  Subject Type
                </label>
                <select
                  name="subjectType"
                  value={formData.subjectType}
                  onChange={handleChange}
                  className="block w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-white"
                >
                  <option value="Mandatory">Mandatory</option>
                  <option value="Elective">Elective</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold tracking-wider text-slate-700 uppercase mb-1.5">
                Description (Optional)
              </label>
              <textarea
                name="description"
                rows={3}
                value={formData.description}
                onChange={handleChange}
                placeholder="Optional subject description or syllabus overview..."
                className="block w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-4">
            <button
              type="button"
              onClick={() => navigate('/admin/subjects')}
              className="px-6 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition-all disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Subject'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateSubject;
