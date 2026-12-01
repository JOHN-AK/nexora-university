import React, { useState, useEffect } from 'react';
import { Shield, Search, Calendar, Filter, Eye, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import api from '../../services/api';

/**
 * Admin Audit Logs Component
 * Provides comprehensive administrator visibility into system security events and audit records.
 */
const AdminAuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 25, total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [selectedLog, setSelectedLog] = useState(null);

  const [actionFilter, setActionFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [outcomeFilter, setOutcomeFilter] = useState('');

  useEffect(() => {
    fetchLogs(1);
  }, [actionFilter, roleFilter, outcomeFilter]);

  const fetchLogs = async (page = 1) => {
    setLoading(true);
    try {
      let url = `/audit-logs?page=${page}&limit=25&`;
      if (actionFilter) url += `action=${actionFilter}&`;
      if (roleFilter) url += `role=${roleFilter}&`;
      if (outcomeFilter) url += `outcome=${outcomeFilter}&`;

      const res = await api.get(url);
      setLogs(res.data.data?.logs || []);
      setPagination(res.data.data?.pagination || { page: 1, limit: 25, total: 0, pages: 1 });
    } catch (err) {
      console.error('Failed to fetch audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">System Security Audit Logs</h1>
        <p className="text-sm text-slate-500 mt-1">Immutable audit trail of security events, administrative actions, and user activities.</p>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold tracking-wider text-slate-700 uppercase mb-1">Filter by Action</label>
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="block w-full px-4 py-2 text-sm border border-slate-200 rounded-xl bg-white"
          >
            <option value="">All Actions</option>
            <option value="login.success">Login Success</option>
            <option value="login.failure">Login Failure</option>
            <option value="logout">Logout</option>
            <option value="account.created">Account Created</option>
            <option value="result.published">Result Published</option>
            <option value="payment.verified">Payment Verified</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold tracking-wider text-slate-700 uppercase mb-1">Filter by Actor Role</label>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="block w-full px-4 py-2 text-sm border border-slate-200 rounded-xl bg-white"
          >
            <option value="">All Roles</option>
            <option value="admin">Admin</option>
            <option value="faculty">Faculty</option>
            <option value="student">Student</option>
            <option value="system">System</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold tracking-wider text-slate-700 uppercase mb-1">Filter by Outcome</label>
          <select
            value={outcomeFilter}
            onChange={(e) => setOutcomeFilter(e.target.value)}
            className="block w-full px-4 py-2 text-sm border border-slate-200 rounded-xl bg-white"
          >
            <option value="">All Outcomes</option>
            <option value="success">Success</option>
            <option value="failure">Failure</option>
            <option value="partial">Partial</option>
          </select>
        </div>
      </div>

      {/* Audit Logs Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-4 px-6">Timestamp</th>
                <th className="py-4 px-6">Actor & Role</th>
                <th className="py-4 px-6">Action Event</th>
                <th className="py-4 px-6">Target Resource</th>
                <th className="py-4 px-6">Outcome</th>
                <th className="py-4 px-6 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-500">Loading audit records...</td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-500">No audit records found.</td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-4 px-6 text-xs text-slate-500 font-mono">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-semibold text-slate-900">{log.actor?.email}</div>
                      <div className="text-xs uppercase tracking-wider font-bold text-blue-600">{log.actor?.role}</div>
                    </td>
                    <td className="py-4 px-6 font-mono text-xs font-semibold text-slate-800">
                      {log.action}
                    </td>
                    <td className="py-4 px-6 text-slate-700">
                      {log.target?.resourceType ? (
                        <div>
                          <span className="capitalize font-medium">{log.target.resourceType}</span>
                          {log.target.resourceIdentifier && <span className="text-xs text-slate-400 block font-mono">{log.target.resourceIdentifier}</span>}
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">N/A</span>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                        log.outcome === 'success'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}>
                        {log.outcome === 'success' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                        {log.outcome.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => setSelectedLog(log)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 border-t border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="text-xs text-slate-500">
            Showing page <span className="font-semibold">{pagination.page}</span> of <span className="font-semibold">{pagination.pages}</span> ({pagination.total} total events)
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => fetchLogs(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-700 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              onClick={() => fetchLogs(pagination.page + 1)}
              disabled={pagination.page >= pagination.pages}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-700 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Details Modal */}
      {selectedLog && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-900">Audit Log Event Details</h2>
              <button onClick={() => setSelectedLog(null)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Timestamp</div>
                  <div className="font-mono text-slate-800 mt-0.5">{new Date(selectedLog.timestamp).toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Action</div>
                  <div className="font-mono text-blue-700 font-bold mt-0.5">{selectedLog.action}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Actor Email</div>
                  <div className="font-semibold text-slate-800 mt-0.5">{selectedLog.actor?.email}</div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Actor Role</div>
                  <div className="uppercase font-bold text-slate-700 mt-0.5">{selectedLog.actor?.role}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">IP Address</div>
                  <div className="font-mono text-slate-700 mt-0.5">{selectedLog.ipAddress || 'N/A'}</div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Outcome</div>
                  <div className="font-semibold text-emerald-700 mt-0.5 uppercase">{selectedLog.outcome}</div>
                </div>
              </div>

              {selectedLog.metadata && Object.keys(selectedLog.metadata).length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Event Metadata</div>
                  <pre className="p-3 rounded-xl bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto">
                    {JSON.stringify(selectedLog.metadata, null, 2)}
                  </pre>
                </div>
              )}

              <div className="flex justify-end pt-4 border-t border-slate-100">
                <button
                  onClick={() => setSelectedLog(null)}
                  className="px-5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAuditLogs;