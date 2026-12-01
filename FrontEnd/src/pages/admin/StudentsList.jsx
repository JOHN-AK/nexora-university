import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Search, UserCheck, AlertTriangle, ArrowUpRight, AlertCircle, RefreshCw, Mail, CheckCircle2, Trash2, UserX } from 'lucide-react';
import api from '../../services/api';
import { Modal } from '../../components/ui/Modal';

/**
 * Premium Students List Management Component
 * Includes status-based management actions: Delete Account for pending students,
 * and Manage Account (Deactivate / Permanent Delete) for active students.
 */
const StudentsList = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [studentErrors, setStudentErrors] = useState({});
  const [activationLinkModal, setActivationLinkModal] = useState(null);
  const [copied, setCopied] = useState(false);

  // Management Modal State
  const [manageModalStudent, setManageModalStudent] = useState(null);
  const [permanentDeleteChecked, setPermanentDeleteChecked] = useState(false);
  const [deleteConfirmStep, setDeleteConfirmStep] = useState(false);

  // Pending Deletion Modal State
  const [pendingDeleteStudent, setPendingDeleteStudent] = useState(null);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/students');
      const data = response.data.data;
      setStudents(data?.students || data || []);
    } catch (err) {
      console.error('Failed to fetch students:', err);
      setError(err.response?.data?.message || 'Failed to load student directory from server.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendInvitation = async (studentId, studentName) => {
    setActionLoadingId(studentId);
    setSuccessMessage('');
    setStudentErrors(prev => ({ ...prev, [studentId]: '' }));

    try {
      const res = await api.post(`/students/${studentId}/resend-invitation`);
      setSuccessMessage(`Activation invitation successfully regenerated for ${studentName}.`);
      if (res.data.data?.activationLink) {
        setActivationLinkModal({
          name: studentName,
          link: res.data.data.activationLink,
        });
      }
      fetchStudents();
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to regenerate activation invitation.';
      setStudentErrors(prev => ({ ...prev, [studentId]: errorMsg }));
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleExecuteDeactivate = async (studentId, studentName) => {
    setActionLoadingId(studentId);
    setSuccessMessage('');
    try {
      await api.delete(`/students/${studentId}`);
      setSuccessMessage(`Student account ${studentName} successfully deactivated.`);
      setManageModalStudent(null);
      setPermanentDeleteChecked(false);
      setDeleteConfirmStep(false);
      fetchStudents();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to deactivate student account.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleExecutePermanentDelete = async (studentId, studentName) => {
    setActionLoadingId(studentId);
    setSuccessMessage('');
    try {
      await api.delete(`/students/${studentId}?permanent=true`);
      setSuccessMessage(`Student account ${studentName} permanently deleted.`);
      setManageModalStudent(null);
      setPendingDeleteStudent(null);
      setPermanentDeleteChecked(false);
      setDeleteConfirmStep(false);
      fetchStudents();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to permanently delete student account.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleCopyLink = () => {
    if (activationLinkModal?.link) {
      navigator.clipboard.writeText(activationLinkModal.link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const filteredStudents = students.filter(s =>
    s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.email || s.userId?.email || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Student Directory</h1>
          <p className="text-sm text-slate-500 mt-1">Manage enrolled students, review account statuses, and provision records.</p>
        </div>
        <button
          onClick={() => navigate('/admin/students/new')}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-lg shadow-blue-500/20 transition-all"
        >
          <UserPlus className="w-4 h-4" /> Enroll New Student
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700 font-medium flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchStudents}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded-lg text-xs font-semibold transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      )}

      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-700 font-medium flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Search & Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search by student name, ID, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          />
        </div>
        <div className="text-xs font-semibold text-slate-500">
          Total Records: <span className="text-slate-900 font-bold">{students.length}</span>
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-4 px-6">Student ID & Name</th>
                <th className="py-4 px-6">Institutional Email</th>
                <th className="py-4 px-6">Department</th>
                <th className="py-4 px-6">Academic Year</th>
                <th className="py-4 px-6">Account Status</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-500">Loading student directory...</td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-500">
                    <div className="max-w-xs mx-auto py-4">
                      <p className="font-semibold text-slate-700 text-base">No students have been registered yet.</p>
                      <p className="text-xs text-slate-400 mt-1">Use the "Enroll New Student" button above to provision new student records.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => {
                  const status = student.status || student.userId?.accountStatus || 'active';
                  const isPending = status === 'pending_activation' || status === 'pending';
                  const isActive = status === 'active';
                  const studentError = studentErrors[student._id];

                  return (
                    <React.Fragment key={student._id}>
                      <tr className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-4 px-6">
                          <div className="font-semibold text-slate-900">{student.fullName}</div>
                          <div className="text-xs font-mono text-slate-500 mt-0.5">{student.studentId}</div>
                        </td>
                        <td className="py-4 px-6 text-slate-600 font-mono text-xs">
                          {student.email || student.userId?.email || 'N/A'}
                        </td>
                        <td className="py-4 px-6 text-slate-700 font-medium">
                          {student.department?.name || student.department || 'General'}
                        </td>
                        <td className="py-4 px-6 text-slate-600">
                          Year {student.academicYear || 1} (Sem {student.semester || 1})
                        </td>
                        <td className="py-4 px-6">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                            status === 'active'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}>
                            {status === 'active' ? <UserCheck className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                            {status.toUpperCase().replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right space-x-2">
                          {isPending && (
                            <>
                              <button
                                onClick={() => handleResendInvitation(student._id, student.fullName)}
                                disabled={actionLoadingId === student._id}
                                className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50"
                              >
                                <Mail className="w-3.5 h-3.5" />
                                {actionLoadingId === student._id ? 'Sending...' : 'Resend Invite'}
                              </button>
                              <button
                                onClick={() => setPendingDeleteStudent(student)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-semibold transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Delete
                              </button>
                            </>
                          )}
                          {isActive && (
                            <button
                              onClick={() => {
                                setManageModalStudent(student);
                                setPermanentDeleteChecked(false);
                                setDeleteConfirmStep(false);
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-xl text-xs font-semibold transition-colors"
                            >
                              <UserX className="w-3.5 h-3.5" /> Manage
                            </button>
                          )}
                          <button
                            onClick={() => navigate(`/admin/students/${student._id}`)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-colors inline-flex items-center gap-1 text-xs font-semibold"
                          >
                            <span>View</span> <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                      {studentError && (
                        <tr className="bg-rose-50/50">
                          <td colSpan="6" className="py-2.5 px-6 text-xs text-rose-700 font-medium">
                            <div className="flex items-center gap-2">
                              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                              <span>Resend Invite Error for {student.fullName}: {studentError}</span>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Activation Link Modal */}
      <Modal isOpen={Boolean(activationLinkModal)} onClose={() => setActivationLinkModal(null)} title={`Activation Invitation: ${activationLinkModal?.name}`}>
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <p className="font-semibold">Activation invitation regenerated successfully.</p>
              <p className="text-xs text-emerald-700 mt-0.5">Share the secure activation link below with the student.</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-700 mb-1">Activation Link</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={activationLinkModal?.link || ''}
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
              onClick={() => setActivationLinkModal(null)}
              className="px-6 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-all shadow-md"
            >
              Close
            </button>
          </div>
        </div>
      </Modal>

      {/* Pending Account Deletion Modal */}
      <Modal isOpen={Boolean(pendingDeleteStudent)} onClose={() => setPendingDeleteStudent(null)} title="Delete Pending Student Account">
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <div>
              <p className="font-semibold">Permanent Deletion Confirmation</p>
              <p className="text-xs text-rose-700 mt-0.5">
                Are you sure you want to permanently delete pending student account <strong className="text-slate-900">{pendingDeleteStudent?.fullName} ({pendingDeleteStudent?.studentId})</strong>? Associated activation credentials will be removed. This cannot be undone.
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setPendingDeleteStudent(null)}
              className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={actionLoadingId === pendingDeleteStudent?._id}
              onClick={() => handleExecutePermanentDelete(pendingDeleteStudent._id, pendingDeleteStudent.fullName)}
              className="px-6 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-xl transition-all shadow-md disabled:opacity-50"
            >
              {actionLoadingId === pendingDeleteStudent?._id ? 'Deleting...' : 'Confirm Permanent Delete'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Manage Active Student Modal */}
      <Modal isOpen={Boolean(manageModalStudent)} onClose={() => { setManageModalStudent(null); setDeleteConfirmStep(false); setPermanentDeleteChecked(false); }} title="Manage Student Account">
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700 space-y-1">
            <p><strong>Student Name:</strong> {manageModalStudent?.fullName}</p>
            <p><strong>Student ID:</strong> {manageModalStudent?.studentId}</p>
            <p><strong>Current Status:</strong> <span className="uppercase font-semibold text-emerald-600">{manageModalStudent?.status || manageModalStudent?.userId?.accountStatus || 'ACTIVE'}</span></p>
          </div>

          {!deleteConfirmStep ? (
            <>
              <div className="space-y-3 pt-2">
                <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
                  <input
                    type="checkbox"
                    checked={permanentDeleteChecked}
                    onChange={(e) => setPermanentDeleteChecked(e.target.checked)}
                    className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-xs font-semibold text-slate-800">
                    Permanently delete this student instead of deactivating
                  </span>
                </label>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => { setManageModalStudent(null); setPermanentDeleteChecked(false); }}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                {permanentDeleteChecked ? (
                  <button
                    type="button"
                    onClick={() => setDeleteConfirmStep(true)}
                    className="px-6 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-xl transition-all shadow-md"
                  >
                    Continue to Permanent Deletion
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={actionLoadingId === manageModalStudent?._id}
                    onClick={() => handleExecuteDeactivate(manageModalStudent._id, manageModalStudent.fullName)}
                    className="px-6 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-xl transition-all shadow-md disabled:opacity-50"
                  >
                    {actionLoadingId === manageModalStudent?._id ? 'Deactivating...' : 'Deactivate Student'}
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
                <p className="font-semibold">Final Confirmation Required</p>
                <p className="text-xs text-rose-700 mt-1">
                  WARNING: You are about to permanently delete student account <strong className="text-slate-900">{manageModalStudent?.fullName}</strong>. This operation is irreversible.
                </p>
              </div>
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmStep(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition-colors"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={actionLoadingId === manageModalStudent?._id}
                  onClick={() => handleExecutePermanentDelete(manageModalStudent._id, manageModalStudent.fullName)}
                  className="px-6 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-xl transition-all shadow-md disabled:opacity-50"
                >
                  {actionLoadingId === manageModalStudent?._id ? 'Deleting...' : 'Confirm Permanent Delete'}
                </button>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default StudentsList;
