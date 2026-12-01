import React, { useState, useEffect } from 'react';
import { User, Mail, Building, Award, Shield, CheckCircle2, Save } from 'lucide-react';
import api from '../../services/api';

/**
 * Faculty Profile Component
 * Displays authenticated faculty member's profile and allows safe phone/contact updates.
 */
const FacultyProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/faculty/me');
      const data = res.data.data;
      setProfile(data);
      setPhone(data.phone || '');
    } catch (err) {
      console.error('Failed to fetch faculty profile:', err);
      setError('Failed to load profile details.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccessMessage('');

    try {
      await api.put(`/faculty/${profile._id}`, { phone });
      setSuccessMessage('Profile phone number updated successfully.');
      setTimeout(() => setSuccessMessage(''), 4000);
      fetchProfile();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 text-center text-slate-500 bg-white rounded-2xl border border-slate-100 shadow-sm">
        Loading faculty profile...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Faculty Academic Profile</h1>
        <p className="text-sm text-slate-500 mt-1">Review your official university appointment credentials and contact details.</p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700 font-medium">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-700 font-medium flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 sm:p-8 border-b border-slate-100 bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-white font-bold text-2xl border border-white/20">
              {profile?.fullName?.[0] || 'F'}
            </div>
            <div>
              <h2 className="text-xl font-bold">{profile?.fullName || 'Faculty Member'}</h2>
              <p className="text-xs text-indigo-200 font-mono mt-0.5">{profile?.employeeId} • {profile?.designation}</p>
            </div>
          </div>
          <span className="self-start sm:self-center px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold">
            Active Faculty Appointment
          </span>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Department Affiliation
              </label>
              <div className="p-3 bg-slate-50 rounded-xl text-slate-900 font-semibold text-sm border border-slate-100">
                {profile?.department?.name || 'Department of Computer Science'}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Academic Designation
              </label>
              <div className="p-3 bg-slate-50 rounded-xl text-slate-900 font-semibold text-sm border border-slate-100">
                {profile?.designation || 'Professor'}
              </div>
            </div>
          </div>

          <form onSubmit={handleUpdate} className="space-y-4 pt-4 border-t border-slate-100">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Contact Phone Number
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 019-2834"
                className="block w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-lg shadow-blue-500/20 transition-all cursor-pointer disabled:opacity-50"
              >
                <Save className="w-4 h-4" /> {submitting ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default FacultyProfile;
