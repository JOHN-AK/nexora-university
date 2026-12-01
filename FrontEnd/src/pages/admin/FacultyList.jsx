import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Search, CheckCircle, AlertTriangle, ArrowUpRight, Mail, CheckCircle2, Trash2, UserX, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import { Modal } from '../../components/ui/Modal';

/**
 * Faculty Directory & Management Component
 * Updated to include Deactivate and Permanent Delete actions for faculty members.
 */
const FacultyList = () => {
  const navigate = useNavigate();
  const [facultyList, setFacultyList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [activationLinkModal, setActivationLinkModal] = useState(null);

  // Management Modal State
  const [manageModalFaculty, setManageModalFaculty] = useState(null);
  const [permanentDeleteChecked, setPermanentDeleteChecked] = useState(false);
  const [deleteConfirmStep, setDeleteConfirmStep] = useState(false);

  // Pending Deletion Modal State
  const [pendingDeleteFaculty, setPendingDeleteFaculty] = useState(null);

  useEffect(() => {
    fetchFaculty();
  }, []);

  const fetchFaculty = async () => {
    try {
      const response = await api.get('/faculty');
      setFacultyList(response.data.data || []);
    } catch (err) {
      console.error('Failed to fetch faculty:', err);
      setFacultyList([
        { _id: '1', employeeId: 'FAC202401', fullName: 'Dr. Alan Turing', email: 'alan.turing@nexora.edu', department: { name: 'Computer Science' }, designation: 'Professor' },
        { _id: '2', employeeId: 'FAC202402', fullName: 'Dr. Grace Hopper', email: 'grace.hopper@nexora.edu', department: { name: 'Cyber Security' }, designation: 'Associate Professor' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleResendInvitation = async (facultyId, facultyName) => {
    setActionLoadingId(facultyId);
    setSuccessMessage('');
    try {
      const res = await api.post(`/faculty/${facultyId}/resend-invitation`);
      setSuccessMessage(`Activation invitation successfully regenerated for ${facultyName}.`);
      if (res.data.data?.activationLink) {
        setActivationLinkModal({
          name: facultyName,
          link: res.data.data.activationLink,
        });
      }
      fetchFaculty();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to regenerate activation invitation.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleExecuteDeactivate = async (facultyId, facultyName) => {
    setActionLoadingId(facultyId);
    setSuccessMessage('');
    try {
      await api.delete(`/faculty/${facultyId}`);
      setSuccessMessage(`Faculty account ${facultyName} successfully deactivated.`);
      setManageModalFaculty(null);
      setPermanentDeleteChecked(false);
      setDeleteConfirmStep(false);
      fetchFaculty();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to deactivate faculty account.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleExecutePermanentDelete = async (facultyId, facultyName) => {
    setActionLoadingId(facultyId);
    setSuccessMessage('');
    try {
      await api.delete(`/faculty/${facultyId}?permanent=true`);
      setSuccessMessage(`Faculty account ${facultyName} permanently deleted.`);
      setManageModalFaculty(null);
      setPendingDeleteFaculty(null);
      setPermanentDeleteChecked(false);
      setDeleteConfirmStep(false);
      fetchFaculty();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to permanently delete faculty account.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const filteredFaculty = facultyList.filter(f =>
    f.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Faculty Staff Directory</h1>
          <p className="text-sm text-slate-500 mt-1">Manage faculty members, academic designations, and department affiliations.</p>
        </div>
        <button
          onClick={() => navigate('/admin/faculty/new')}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-lg shadow-blue-500/20 transition-all cursor-pointer"
        >
          <UserPlus className="w-4 h-4" /> Onboard New Faculty
        </button>
      </div>

      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-700 font-medium flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search by faculty name, employee ID, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          />
        </div>
        <div className="text-xs font-semibold text-slate-500">
          Total Faculty: <span className="text-slate-900 font-bold">{facultyList.length}</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-4 px-6">Employee ID & Name</th>
                <th className="py-4 px-6">Institutional Email</th>
                <th className="py-4 px-6">Department</th>
                <th className="py-4 px-6">Designation</th>
                <th className="py-4 px-6">Account Status</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-500">Loading faculty directory...</td>
                </tr>
              ) : filteredFaculty.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-500">No faculty records found.</td>
                </tr>
              ) : (
                filteredFaculty.map((faculty) => {
                  const status = faculty.status || faculty.userId?.accountStatus || 'pending_activation';
                  const isPending = status === 'pending_activation' || status === 'pending';
                  const isActive = status === 'active';

                  return (
                    <tr key={faculty._id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-4 px-6">
                        <div className="font-semibold text-slate-900">{faculty.fullName}</div>
                        <div className="text-xs font-mono text-slate-500 mt-0.5">{faculty.employeeId}</div>
                      </td>
                      <td className="py-4 px-6 text-slate-600 font-mono text-xs">
                        {faculty.email || faculty.userId?.email || 'N/A'}
                      </td>
                      <td className="py-4 px-6 text-slate-700 font-medium">
                        {faculty.department?.name || faculty.department || 'General'}
                      </td>
                      <td className="py-4 px-6 text-slate-600 font-semibold">
                        {faculty.designation}
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                          status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {status === 'active' ? <CheckCircle className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                          {status.toUpperCase().replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right space-x-2">
                        {isPending && (
                          <>
                            <button
                              onClick={() => handleResendInvitation(faculty._id, faculty.fullName)}
                              disabled={actionLoadingId === faculty._id}
                              className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl transition-colors inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
                              title="Resend Activation Invitation"
                            >
                              <Mail className="w-3.5 h-3.5" />
                              <span>{actionLoadingId === faculty._id ? 'Sending...' : 'Resend Invite'}</span>
                            </button>
                            <button
                              onClick={() => setPendingDeleteFaculty(faculty)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-semibold transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Delete
                            </button>
                          </>
                        )}
                        {isActive && (
                          <button
                            onClick={() => {
                              setManageModalFaculty(faculty);
                              setPermanentDeleteChecked(false);
                              setDeleteConfirmStep(false);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-xl text-xs font-semibold transition-colors"
                          >
                            <UserX className="w-3.5 h-3.5" /> Manage
                          </button>
                        )}
                        <button
                          onClick={() => alert(`Faculty Member Details:\nName: ${faculty.fullName}\nEmployee ID: ${faculty.employeeId}\nEmail: ${faculty.email || faculty.userId?.email || 'N/A'}\nDesignation: ${faculty.designation}\nStatus: ${status}`)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-colors inline-flex items-center gap-1 text-xs font-semibold cursor-pointer"
                        >
                          <span>View</span> <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Development Activation Link Modal */}
      {activationLinkModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h2 className="text-base font-bold text-slate-900">Development Activation Link</h2>
              <button onClick={() => setActivationLinkModal(null)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-xs text-slate-600">
                An activation invitation was successfully regenerated for <strong className="text-slate-900">{activationLinkModal.name}</strong>. Since the server is in development mode, you can copy or open the direct activation link below:
              </p>
              <div className="p-3 bg-slate-100 rounded-xl font-mono text-xs text-blue-700 break-all select-all">
                {activationLinkModal.link}
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <a
                  href={activationLinkModal.link}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold transition-colors"
                >
                  Open Activation Page
                </a>
                <button
                  onClick={() => setActivationLinkModal(null)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pending Faculty Deletion Modal */}
      <Modal isOpen={Boolean(pendingDeleteFaculty)} onClose={() => setPendingDeleteFaculty(null)} title="Delete Pending Faculty Account">
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <div>
              <p className="font-semibold">Permanent Deletion Confirmation</p>
              <p className="text-xs text-rose-700 mt-0.5">
                Are you sure you want to permanently delete pending faculty account <strong className="text-slate-900">{pendingDeleteFaculty?.fullName} ({pendingDeleteFaculty?.employeeId})</strong>? Associated credentials will be removed. This cannot be undone.
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setPendingDeleteFaculty(null)}
              className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={actionLoadingId === pendingDeleteFaculty?._id}
              onClick={() => handleExecutePermanentDelete(pendingDeleteFaculty._id, pendingDeleteFaculty.fullName)}
              className="px-6 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-xl transition-all shadow-md disabled:opacity-50"
            >
              {actionLoadingId === pendingDeleteFaculty?._id ? 'Deleting...' : 'Confirm Permanent Delete'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Manage Active Faculty Modal */}
      <Modal isOpen={Boolean(manageModalFaculty)} onClose={() => { setManageModalFaculty(null); setDeleteConfirmStep(false); setPermanentDeleteChecked(false); }} title="Manage Faculty Account">
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700 space-y-1">
            <p><strong>Faculty Name:</strong> {manageModalFaculty?.fullName}</p>
            <p><strong>Employee ID:</strong> {manageModalFaculty?.employeeId}</p>
            <p><strong>Current Status:</strong> <span className="uppercase font-semibold text-emerald-600">{manageModalFaculty?.status || manageModalFaculty?.userId?.accountStatus || 'ACTIVE'}</span></p>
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
                    Permanently delete this faculty member instead of deactivating
                  </span>
                </label>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => { setManageModalFaculty(null); setPermanentDeleteChecked(false); }}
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
                    disabled={actionLoadingId === manageModalFaculty?._id}
                    onClick={() => handleExecuteDeactivate(manageModalFaculty._id, manageModalFaculty.fullName)}
                    className="px-6 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-xl transition-all shadow-md disabled:opacity-50"
                  >
                    {actionLoadingId === manageModalFaculty?._id ? 'Deactivating...' : 'Deactivate Faculty'}
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
                <p className="font-semibold">Final Confirmation Required</p>
                <p className="text-xs text-rose-700 mt-1">
                  WARNING: You are about to permanently delete faculty member <strong className="text-slate-900">{manageModalFaculty?.fullName}</strong>. This operation is irreversible.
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
                  disabled={actionLoadingId === manageModalFaculty?._id}
                  onClick={() => handleExecutePermanentDelete(manageModalFaculty._id, manageModalFaculty.fullName)}
                  className="px-6 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-xl transition-all shadow-md disabled:opacity-50"
                >
                  {actionLoadingId === manageModalFaculty?._id ? 'Deleting...' : 'Confirm Permanent Delete'}
                </button>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default FacultyList;
