import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, Building, Calendar, Award, ShieldCheck, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';

/**
 * Student Profile Component
 * Displays authenticated student personal and academic information securely.
 */
const StudentProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await api.get('/students/me');
      setProfile(res.data.data);
    } catch (err) {
      console.error('Failed to fetch student profile:', err);
      setError('Failed to load profile details.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 text-center text-slate-500 bg-white rounded-2xl border border-slate-100 shadow-sm">
        Loading student profile...
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-sm text-rose-700 font-medium text-center">
        {error || 'Student profile could not be loaded.'}
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Student Academic Profile</h1>
        <p className="text-sm text-slate-500 mt-1">Official institutional appointment credentials, department assignment, and contact details.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 sm:p-8 border-b border-slate-100 bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-white font-bold text-2xl border border-white/20 shadow-lg">
              {profile.fullName?.[0] || 'S'}
            </div>
            <div>
              <h2 className="text-xl font-bold">{profile.fullName}</h2>
              <p className="text-xs text-blue-200 font-mono mt-0.5">{profile.studentId} • {profile.course?.name || 'Enrolled Course'}</p>
            </div>
          </div>
          <span className="self-start sm:self-center px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" /> Active Student
          </span>
        </div>

        <div className="p-6 sm:p-8 space-y-8">
          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Personal Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-6 rounded-2xl bg-slate-50/50 border border-slate-100">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Full Name</label>
                <div className="text-sm font-semibold text-slate-900">{profile.fullName}</div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Student ID</label>
                <div className="text-sm font-semibold text-slate-900 font-mono">{profile.studentId}</div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Institutional Email</label>
                <div className="text-sm font-semibold text-slate-900">{profile.userId?.email || 'student@nexora.edu'}</div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Contact Number</label>
                <div className="text-sm font-semibold text-slate-900">{profile.phone || 'Not provided'}</div>
              </div>
            </div>
          </div>

          {/* Academic Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Academic Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 p-6 rounded-2xl bg-slate-50/50 border border-slate-100">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Department</label>
                <div className="text-sm font-semibold text-slate-900">{profile.department?.name || 'Department Assigned'}</div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Degree Programme</label>
                <div className="text-sm font-semibold text-slate-900">{profile.course?.name || 'Course Enrolled'}</div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Academic Year</label>
                <div className="text-sm font-semibold text-slate-900">Year {profile.academicYear}</div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Current Semester</label>
                <div className="text-sm font-semibold text-slate-900">Semester {profile.semester}</div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Enrollment Date</label>
                <div className="text-sm font-semibold text-slate-900">{new Date(profile.createdAt || Date.now()).toLocaleDateString()}</div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Account Status</label>
                <div className="text-sm font-semibold text-emerald-700 capitalize">{profile.userId?.accountStatus || 'Active'}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;
