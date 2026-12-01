import React, { useState, useEffect } from 'react';
import { Shield, CheckCircle2, XCircle, AlertTriangle, Activity, Lock, Users } from 'lucide-react';
import api from '../../services/api';

/**
 * Admin Security Dashboard Component
 * Displays system security metrics, authentication summaries, and recent security events.
 */
const AdminSecurityDashboard = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSecuritySummary();
  }, []);

  const fetchSecuritySummary = async () => {
    setLoading(true);
    try {
      const res = await api.get('/audit-logs/dashboard/summary');
      setSummary(res.data.data || null);
    } catch (err) {
      console.error('Failed to fetch security summary:', err);
    } finally {
      setLoading(false);
    }
  };

  const metrics = summary?.metrics || {
    totalEvents: 0,
    successLogins: 0,
    failedLogins: 0,
    unauthorizedAttempts: 0,
    sessionRevocations: 0,
  };

  const recentEvents = summary?.recentEvents || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Security Monitoring & Analytics</h1>
        <p className="text-sm text-slate-500 mt-1">Real-time administrator security overview based on immutable system audit records.</p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Audit Events</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{metrics.totalEvents}</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <div className="text-xs font-semibold text-emerald-600 uppercase tracking-wider flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Successful Logins
          </div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">{metrics.successLogins}</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <div className="text-xs font-semibold text-rose-600 uppercase tracking-wider flex items-center gap-1">
            <XCircle className="w-3.5 h-3.5" /> Failed Logins
          </div>
          <div className="text-2xl font-extrabold text-rose-700 mt-1">{metrics.failedLogins}</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <div className="text-xs font-semibold text-amber-600 uppercase tracking-wider flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" /> Security Failures
          </div>
          <div className="text-2xl font-extrabold text-amber-700 mt-1">{metrics.unauthorizedAttempts}</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <div className="text-xs font-semibold text-blue-600 uppercase tracking-wider flex items-center gap-1">
            <Lock className="w-3.5 h-3.5" /> Session Revocations
          </div>
          <div className="text-2xl font-extrabold text-blue-700 mt-1">{metrics.sessionRevocations}</div>
        </div>
      </div>

      {/* Recent Security Events Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-600" /> Recent Security Audit Events
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/30 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-4 px-6">Timestamp</th>
                <th className="py-4 px-6">Actor</th>
                <th className="py-4 px-6">Role</th>
                <th className="py-4 px-6">Action</th>
                <th className="py-4 px-6">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-slate-500">Loading security events...</td>
                </tr>
              ) : recentEvents.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-slate-500">No recent security events recorded.</td>
                </tr>
              ) : (
                recentEvents.map((event) => (
                  <tr key={event._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-4 px-6 text-xs font-mono text-slate-500">
                      {new Date(event.timestamp).toLocaleString()}
                    </td>
                    <td className="py-4 px-6 font-semibold text-slate-900">
                      {event.actor?.email}
                    </td>
                    <td className="py-4 px-6 uppercase text-xs font-bold text-slate-700">
                      {event.actor?.role}
                    </td>
                    <td className="py-4 px-6 font-mono text-xs font-semibold text-slate-800">
                      {event.action}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                        event.outcome === 'success'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}>
                        {event.outcome.toUpperCase()}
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

export default AdminSecurityDashboard;