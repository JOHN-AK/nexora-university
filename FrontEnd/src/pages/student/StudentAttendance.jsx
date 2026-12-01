import React, { useState, useEffect } from 'react';
import { ShieldCheck, Calendar, Filter, Download, BookOpen, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';

/**
 * Student Attendance Page Component
 * Displays overall statistics, subject-wise breakdown, and detailed class history with filters.
 */
const StudentAttendance = () => {
  const [stats, setStats] = useState({ total: 0, present: 0, absent: 0, late: 0, percentage: 0 });
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    fetchAttendance();
  }, [selectedSubject, selectedStatus, startDate, endDate]);

  const fetchAttendance = async () => {
    setLoading(true);
    setError('');
    try {
      let url = '/attendance?';
      const params = new URLSearchParams();
      if (selectedSubject) params.append('courseId', selectedSubject);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const res = await api.get(`/attendance?${params.toString()}`);
      const data = res.data.data || {};
      let fetchedRecords = data.records || [];

      // Filter by status on frontend if specified
      if (selectedStatus) {
        fetchedRecords = fetchedRecords.filter(r => r.status === selectedStatus);
      }

      setRecords(fetchedRecords);
      setStats(data.stats || { total: 0, present: 0, absent: 0, late: 0, percentage: 0 });
    } catch (err) {
      console.error('Failed to fetch attendance:', err);
      setError('Failed to load attendance records.');
    } finally {
      setLoading(false);
    }
  };

  // Compute subject-wise breakdown
  const subjectMap = {};
  records.forEach(rec => {
    const courseId = rec.course?._id || 'unknown';
    const courseName = rec.course ? `${rec.course.courseCode} - ${rec.course.name}` : 'Unknown Course';
    if (!subjectMap[courseId]) {
      subjectMap[courseId] = { name: courseName, total: 0, present: 0, absent: 0, late: 0 };
    }
    subjectMap[courseId].total += 1;
    if (rec.status === 'present') subjectMap[courseId].present += 1;
    if (rec.status === 'absent') subjectMap[courseId].absent += 1;
    if (rec.status === 'late') subjectMap[courseId].late += 1;
  });

  const subjectBreakdown = Object.values(subjectMap).map(sub => ({
    ...sub,
    percentage: sub.total > 0 ? Number(((sub.present / sub.total) * 100).toFixed(1)) : 0,
  }));

  const isEligible = stats.percentage >= 75;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Attendance & Academic Engagement</h1>
        <p className="text-sm text-slate-500 mt-1">Review your institutional attendance percentage, course-wise breakdowns, and class history logs.</p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700 font-medium">
          {error}
        </div>
      )}

      {/* Overview Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Overall Attendance</p>
            <p className={`text-3xl font-bold mt-2 ${isEligible ? 'text-emerald-600' : 'text-amber-600'}`}>
              {stats.percentage}%
            </p>
            <span className={`inline-flex items-center gap-1 text-xs font-medium mt-1 ${isEligible ? 'text-emerald-600' : 'text-amber-600'}`}>
              {isEligible ? <ShieldCheck className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
              {isEligible ? 'Eligible (>75% threshold)' : 'Below 75% threshold'}
            </span>
          </div>
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isEligible ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Classes</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">{stats.total}</p>
            <span className="text-xs text-slate-500 font-medium mt-1 block">Conducted sessions</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Classes Attended</p>
            <p className="text-3xl font-bold text-emerald-600 mt-2">{stats.present + stats.late}</p>
            <span className="text-xs text-emerald-600 font-medium mt-1 block">{stats.present} Present, {stats.late} Late</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Classes Missed</p>
            <p className="text-3xl font-bold text-rose-600 mt-2">{stats.absent}</p>
            <span className="text-xs text-rose-600 font-medium mt-1 block">Absent without excuse</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Subject-Wise Attendance Summary */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sm:p-8 space-y-6">
        <h2 className="text-lg font-bold text-slate-900">Subject-Wise Attendance Breakdown</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {subjectBreakdown.length === 0 ? (
            <p className="text-sm text-slate-500 col-span-2">No subject attendance records available yet.</p>
          ) : (
            subjectBreakdown.map((sub, idx) => (
              <div key={idx} className="p-5 rounded-2xl border border-slate-100 bg-slate-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-slate-900 text-sm truncate">{sub.name}</h3>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${sub.percentage >= 75 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                    {sub.percentage}%
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                  <div
                    className={`h-2.5 rounded-full ${sub.percentage >= 75 ? 'bg-emerald-600' : 'bg-amber-500'}`}
                    style={{ width: `${Math.min(100, sub.percentage)}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-slate-500 font-medium">
                  <span>Total: {sub.total}</span>
                  <span>Present: {sub.present}</span>
                  <span>Absent: {sub.absent}</span>
                  <span>Late: {sub.late}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Detailed Class History */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Detailed Class Attendance History</h2>
            <p className="text-xs text-slate-500 mt-0.5">Chronological log of verified attendance sessions.</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="">All Statuses</option>
              <option value="present">Present</option>
              <option value="absent">Absent</option>
              <option value="late">Late</option>
              <option value="excused">Excused</option>
            </select>

            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-4 px-6">Date</th>
                <th className="py-4 px-6">Subject / Course</th>
                <th className="py-4 px-6">Faculty Instructor</th>
                <th className="py-4 px-6">Remarks</th>
                <th className="py-4 px-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-slate-500">Loading attendance history...</td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-slate-500">No attendance records found matching your filters.</td>
                </tr>
              ) : (
                records.map((rec) => (
                  <tr key={rec._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-4 px-6 font-semibold text-slate-900 whitespace-nowrap">
                      {new Date(rec.date).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6 font-medium text-slate-800">
                      {rec.course ? `${rec.course.courseCode} - ${rec.course.name}` : 'Course Info Unavailable'}
                    </td>
                    <td className="py-4 px-6 text-slate-600">
                      {rec.faculty?.fullName || 'Assigned Faculty'}
                    </td>
                    <td className="py-4 px-6 text-slate-500 text-xs">
                      {rec.remarks || '—'}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                        rec.status === 'present'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : rec.status === 'late'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : rec.status === 'excused'
                          ? 'bg-purple-50 text-purple-700 border border-purple-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}>
                        {rec.status.toUpperCase()}
                      </span>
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

export default StudentAttendance;
