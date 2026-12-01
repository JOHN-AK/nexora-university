import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Mail, Phone, Building, BookOpen, Calendar, Shield, AlertCircle } from 'lucide-react';
import api from '../../services/api';

/**
 * Admin Student Details Component
 * Fetches and displays comprehensive student information via GET /api/v1/students/:id
 */
const StudentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStudentDetails = async () => {
      try {
        const res = await api.get(`/students/${id}`);
        setStudent(res.data.data || res.data);
      } catch (err) {
        console.error('Failed to fetch student details:', err);
        setError(err.response?.data?.message || 'Student record could not be found or access is unauthorized.');
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      fetchStudentDetails();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto py-16 text-center text-slate-500">
        Loading student profile details...
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="max-w-xl mx-auto py-16 space-y-4 text-center">
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium flex items-center justify-center gap-2">
          <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
          <span>{error || 'Student record not found.'}</span>
        </div>
        <button
          onClick={() => navigate('/admin/students')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Student Directory
        </button>
      </div>
    );
  }

  const status = student.status || student.userId?.accountStatus || 'active';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/admin/students')}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Student Directory
        </button>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
          Student Profile Inspection
        </span>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden">
        {/* Header Banner */}
        <div className="px-8 py-6 border-b border-slate-100 bg-gradient-to-r from-slate-900 to-slate-800 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-bold text-xl shadow-lg">
              {student.fullName ? student.fullName.charAt(0) : 'S'}
            </div>
            <div>
              <h1 className="text-xl font-bold">{student.fullName}</h1>
              <p className="text-xs font-mono text-slate-300 mt-0.5">ID: {student.studentId}</p>
            </div>
          </div>
          <div>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
              status === 'active'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
            }`}>
              {status.replace('_', ' ')}
            </span>
          </div>
        </div>

        <div className="p-8 space-y-8">
          {/* A. Personal Information */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
              <User className="w-4 h-4 text-blue-600" /> Personal Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50/60 p-6 rounded-2xl border border-slate-100">
              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">Full Name</p>
                <p className="text-sm font-semibold text-slate-900 mt-1">{student.fullName}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">Institutional Email</p>
                <p className="text-sm font-mono text-slate-800 mt-1 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" /> {student.email || student.userId?.email || 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">Phone Number</p>
                <p className="text-sm text-slate-800 mt-1 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" /> {student.phone || 'Not provided'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">Student Institutional ID</p>
                <p className="text-sm font-mono text-slate-800 mt-1">{student.studentId}</p>
              </div>
            </div>
          </div>

          {/* B. Academic Information */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-600" /> Academic Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50/60 p-6 rounded-2xl border border-slate-100">
              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">Department</p>
                <p className="text-sm font-semibold text-slate-900 mt-1 flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5 text-slate-400" /> {student.department?.name || student.departmentCode || 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">Degree Programme / Course</p>
                <p className="text-sm font-semibold text-slate-900 mt-1">{student.course?.name || student.course || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">Academic Year & Semester</p>
                <p className="text-sm font-semibold text-slate-900 mt-1">
                  Year {student.academicYear} (Semester {student.semester})
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">Enrollment Date</p>
                <p className="text-sm text-slate-800 mt-1 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" /> {student.enrollmentDate ? new Date(student.enrollmentDate).toLocaleDateString() : 'N/A'}
                </p>
              </div>
            </div>
          </div>

          {/* C. Account Information */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
              <Shield className="w-4 h-4 text-blue-600" /> Account Security & Status
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50/60 p-6 rounded-2xl border border-slate-100">
              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">Account Status</p>
                <p className="text-sm font-semibold text-slate-900 mt-1 capitalize">{status.replace('_', ' ')}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">Last Login</p>
                <p className="text-sm text-slate-800 mt-1">
                  {student.userId?.lastLogin ? new Date(student.userId.lastLogin).toLocaleString() : 'Never logged in'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDetails;
