import React, { useState, useEffect } from 'react';
import { Award, CheckCircle2, XCircle, Search, Calendar, FileText } from 'lucide-react';
import api from '../../services/api';

/**
 * Student Results View Component
 * Displays published examination results for the authenticated student.
 */
const StudentResults = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    setLoading(true);
    try {
      const res = await api.get('/results');
      setResults(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch student results:', err);
    } finally {
      setLoading(false);
    }
  };

  // Group by academicSession or just list with summaries
  const totalPassed = results.filter(r => r.status === 'pass').length;
  const totalFailed = results.filter(r => r.status === 'fail').length;
  const avgPercentage =
    results.length > 0
      ? (
          results.reduce((acc, r) => acc + (r.obtainedMarks / r.maxMarks) * 100, 0) /
          results.length
        ).toFixed(1)
      : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Examination Results</h1>
        <p className="text-sm text-slate-500 mt-1">Official published academic examination grades, percentage scores, and pass/fail status.</p>
      </div>

      {/* Academic Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Exams Taken</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{results.length}</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <div className="text-xs font-semibold text-emerald-600 uppercase tracking-wider flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Subjects Passed
          </div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">{totalPassed}</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <div className="text-xs font-semibold text-rose-600 uppercase tracking-wider flex items-center gap-1">
            <XCircle className="w-3.5 h-3.5" /> Subjects Failed
          </div>
          <div className="text-2xl font-extrabold text-rose-700 mt-1">{totalFailed}</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <div className="text-xs font-semibold text-blue-600 uppercase tracking-wider">Average Score</div>
          <div className="text-2xl font-extrabold text-blue-700 mt-1">{avgPercentage}%</div>
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-4 px-6">Examination & Course</th>
                <th className="py-4 px-6">Exam Date</th>
                <th className="py-4 px-6">Marks & Percentage</th>
                <th className="py-4 px-6">Grade</th>
                <th className="py-4 px-6">Final Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-slate-500">Loading published examination results...</td>
                </tr>
              ) : results.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-slate-500">
                    No published results found yet. Check back after your faculty publishes exam grades.
                  </td>
                </tr>
              ) : (
                results.map((result) => {
                  const percentage = ((result.obtainedMarks / result.maxMarks) * 100).toFixed(1);
                  return (
                    <tr key={result._id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-4 px-6">
                        <div className="font-semibold text-slate-900">{result.examination?.examName}</div>
                        <div className="text-xs text-slate-500">
                          {result.course?.courseCode} - {result.course?.name}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-slate-700">
                        {new Date(result.examination?.examDate).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-6">
                        <div className="font-semibold text-slate-900">
                          {result.obtainedMarks} / {result.maxMarks}
                        </div>
                        <div className="text-xs text-slate-500 font-medium">
                          {percentage}%
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-blue-50 text-blue-800 text-sm font-extrabold border border-blue-100">
                          {result.grade}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                          result.status === 'pass'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}>
                          {result.status === 'pass' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                          {result.status.toUpperCase()}
                        </span>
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

export default StudentResults;