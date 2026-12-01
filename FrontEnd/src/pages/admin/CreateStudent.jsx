import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Mail, User, Building, BookOpen, CheckCircle2, ArrowLeft } from 'lucide-react';
import api from '../../services/api';
import { Modal } from '../../components/ui/Modal';

/**
 * Premium Create Student Form Component
 * Corrected to submit backend-expected fields and display activation link modal upon success.
 */
const CreateStudent = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [successMessage, setSuccessMessage] = useState('');
  const [error, setError] = useState('');

  // Activation Link Modal State
  const [activationModalOpen, setActivationModalOpen] = useState(false);
  const [activationLink, setActivationLink] = useState('');
  const [copied, setCopied] = useState(false);

  const [formData, setFormData] = useState({
    studentId: '',
    name: '',
    email: '',
    departmentId: '',
    courseId: '',
    academicYear: 3,
    semester: 5,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [deptRes, courseRes] = await Promise.all([
          api.get('/departments'),
          api.get('/courses'),
        ]);
        const deptList = deptRes.data.data || [];
        const courseList = courseRes.data.data || [];
        setDepartments(deptList);
        setCourses(courseList);

        if (deptList.length > 0) {
          const firstDeptId = deptList[0]._id;
          const matchingCourses = courseList.filter(c => (c.department?._id || c.department) === firstDeptId);
          setFormData(prev => ({
            ...prev,
            departmentId: firstDeptId,
            courseId: matchingCourses.length > 0 ? matchingCourses[0]._id : (courseList[0]?._id || '')
          }));
        }
      } catch (err) {
        console.error('Failed to fetch departments and courses:', err);
        setError('Failed to load department and course options.');
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'departmentId') {
      const matchingCourses = courses.filter(c => (c.department?._id || c.department) === value);
      setFormData(prev => ({
        ...prev,
        departmentId: value,
        courseId: matchingCourses.length > 0 ? matchingCourses[0]._id : ''
      }));
    } else if (name === 'academicYear' || name === 'semester') {
      setFormData(prev => ({ ...prev, [name]: Number(value) }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      const payload = {
        studentId: formData.studentId.trim(),
        name: formData.name.trim(),
        email: formData.email.trim(),
        departmentId: formData.departmentId,
        courseId: formData.courseId,
        academicYear: Number(formData.academicYear) || 1,
        semester: Number(formData.semester) || 1,
      };

      const res = await api.post('/students', payload);
      const link = res.data?.data?.activationLink;
      if (link) {
        setActivationLink(link);
        setActivationModalOpen(true);
      } else {
        setSuccessMessage('Student provisioned successfully! Activation email sent.');
        setTimeout(() => {
          navigate('/admin/students');
        }, 2000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create student account.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(activationLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const filteredCourses = courses.filter(c => (c.department?._id || c.department) === formData.departmentId);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/admin/students')}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Students
        </button>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
          Provisioning Policy: Pending Activation
        </span>
      </div>

      {/* Form Card */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50">
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-blue-600" /> Enroll New Student
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Create an institutional account. A secure activation token will be generated automatically.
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold tracking-wider text-slate-700 uppercase mb-1.5">
                University Student ID
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  name="studentId"
                  required
                  value={formData.studentId}
                  onChange={handleChange}
                  placeholder="STU1003"
                  className="block w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold tracking-wider text-slate-700 uppercase mb-1.5">
                Full Name
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="John Williams"
                  className="block w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold tracking-wider text-slate-700 uppercase mb-1.5">
                Institutional Email
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="john.w@nexora.edu"
                  className="block w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold tracking-wider text-slate-700 uppercase mb-1.5">
                Department
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Building className="w-4 h-4" />
                </div>
                <select
                  name="departmentId"
                  value={formData.departmentId}
                  onChange={handleChange}
                  className="block w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-white"
                >
                  {departments.map(dept => (
                    <option key={dept._id} value={dept._id}>
                      {dept.name} ({dept.departmentCode})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold tracking-wider text-slate-700 uppercase mb-1.5">
                Course / Program
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <BookOpen className="w-4 h-4" />
                </div>
                <select
                  name="courseId"
                  value={formData.courseId}
                  onChange={handleChange}
                  className="block w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-white"
                >
                  {filteredCourses.map(course => (
                    <option key={course._id} value={course._id}>
                      {course.name} ({course.courseCode})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold tracking-wider text-slate-700 uppercase mb-1.5">
                Academic Year & Semester
              </label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  name="academicYear"
                  value={formData.academicYear}
                  onChange={handleChange}
                  className="block w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-white"
                >
                  <option value={1}>1st Year</option>
                  <option value={2}>2nd Year</option>
                  <option value={3}>3rd Year</option>
                  <option value={4}>4th Year</option>
                </select>
                <select
                  name="semester"
                  value={formData.semester}
                  onChange={handleChange}
                  className="block w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-white"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                    <option key={sem} value={sem}>Sem {sem}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-4">
            <button
              type="button"
              onClick={() => navigate('/admin/students')}
              className="px-6 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition-all disabled:opacity-50"
            >
              {loading ? 'Provisioning...' : 'Provision Student Account'}
            </button>
          </div>
        </form>
      </div>

      {/* Activation Link Modal */}
      <Modal isOpen={activationModalOpen} onClose={() => navigate('/admin/students')} title="Student Provisioned Successfully">
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <p className="font-semibold">Account created in pending activation status.</p>
              <p className="text-xs text-emerald-700 mt-0.5">Share the secure activation link below with the student or direct them to activate.</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-700 mb-1">Activation Link</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={activationLink}
                className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl text-slate-700 select-all"
                onFocus={(e) => e.target.select()}
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition-all shrink-0 shadow-md shadow-blue-500/20"
              >
                {copied ? 'Copied!' : 'Copy Link'}
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="button"
              onClick={() => navigate('/admin/students')}
              className="px-6 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-all shadow-md"
            >
              Done & Return to Students
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CreateStudent;
