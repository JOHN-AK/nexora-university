import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Download, FileText, CheckCircle2, XCircle, ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import api from '../../services/api';

/**
 * Admin Bulk CSV Import Component
 * Allows administrators to download CSV templates, upload CSV files, preview parsed validation results,
 * and securely execute batch student/faculty provisioning.
 */
const AdminBulkImport = () => {
  const navigate = useNavigate();
  const [importType, setImportType] = useState('student');
  const [csvText, setCsvText] = useState('');
  const [previewData, setPreviewData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [error, setError] = useState('');

  const studentTemplate = `studentId,name,email,department,course,academicYear,semester
CS2024001,Alice Smith,alice.smith@college.edu,Computer Science & Engineering,B.Tech Cyber Security,3,5
CS2024002,Bob Jones,bob.jones@college.edu,Computer Science & Engineering,B.Tech Cyber Security,1,2`;

  const facultyTemplate = `employeeId,name,email,department,designation
EMP1001,Dr. Robert Taylor,robert.taylor@college.edu,Computer Science & Engineering,Professor
EMP1002,Prof. Emily Davis,emily.davis@college.edu,Cyber Security,Associate Professor`;

  const handleDownloadTemplate = () => {
    const content = importType === 'student' ? studentTemplate : facultyTemplate;
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `nexora_${importType}_import_template.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setCsvText(event.target.result);
      setPreviewData(null);
      setImportResult(null);
      setError('');
    };
    reader.readAsText(file);
  };

  const handlePreview = async (e) => {
    e.preventDefault();
    if (!csvText.trim()) {
      setError('Please upload or paste CSV data before previewing.');
      return;
    }

    setLoading(true);
    setError('');
    setImportResult(null);

    try {
      const res = await api.post('/imports/preview', {
        csvData: csvText,
        importType,
      });
      setPreviewData(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to parse and validate CSV data.');
    } finally {
      setLoading(false);
    }
  };

  const handleExecuteImport = async () => {
    if (!previewData || previewData.validRows === 0) return;

    setExecuting(true);
    setError('');

    try {
      const res = await api.post('/imports/execute', {
        rows: previewData.rows,
        importType,
      });
      setImportResult(res.data.data);
      setPreviewData(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to execute bulk import.');
    } finally {
      setExecuting(false);
    }
  };

  const handleDownloadErrorReport = () => {
    if (!importResult || !importResult.failedRows || importResult.failedRows.length === 0) return;
    const content = 'Row Number,Failure Reason\n' + importResult.failedRows.map(r => `${r.rowNumber},"${r.error}"`).join('\n');
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `import_error_report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/admin/dashboard')}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5" /> Secure Batch Provisioning Engine
        </span>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Upload className="w-5 h-5 text-blue-600" /> Bulk CSV Account Import
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Upload spreadsheets to provision multiple student or faculty accounts with automated activation invitations.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={importType}
              onChange={(e) => {
                setImportType(e.target.value);
                setPreviewData(null);
                setImportResult(null);
              }}
              className="px-4 py-2 text-sm border border-slate-200 rounded-xl bg-white font-semibold text-slate-800"
            >
              <option value="student">Student Import</option>
              <option value="faculty">Faculty Import</option>
            </select>

            <button
              onClick={handleDownloadTemplate}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors"
            >
              <Download className="w-4 h-4" /> Template CSV
            </button>
          </div>
        </div>

        <div className="p-8 space-y-6">
          {error && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700 font-medium">
              {error}
            </div>
          )}

          {importResult && (
            <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 flex-shrink-0" />
                <div>
                  <h3 className="font-bold text-emerald-900 text-base">Bulk Import Executed Successfully</h3>
                  <p className="text-xs text-emerald-700 mt-0.5">Accounts provisioned and activation invitations dispatched.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="bg-white p-4 rounded-xl border border-emerald-100">
                  <div className="text-xs font-semibold text-slate-400 uppercase">Total Processed</div>
                  <div className="text-xl font-bold text-slate-900 mt-1">{importResult.totalProcessed}</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-emerald-100">
                  <div className="text-xs font-semibold text-emerald-600 uppercase">Successfully Imported</div>
                  <div className="text-xl font-bold text-emerald-700 mt-1">{importResult.successCount}</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-emerald-100">
                  <div className="text-xs font-semibold text-rose-600 uppercase">Failed Records</div>
                  <div className="text-xl font-bold text-rose-700 mt-1">{importResult.failureCount}</div>
                </div>
              </div>

              {importResult.failedRows && importResult.failedRows.length > 0 && (
                <div className="pt-2">
                  <button
                    onClick={handleDownloadErrorReport}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-xl transition-colors shadow-sm"
                  >
                    <Download className="w-4 h-4" /> Download Failed Rows Report (CSV)
                  </button>
                </div>
              )}
            </div>
          )}

          {!previewData && !importResult && (
            <div className="space-y-6">
              {/* File Drop / Upload Box */}
              <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center bg-slate-50/50 hover:bg-slate-50 transition-colors">
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  className="hidden"
                  id="csv-file-input"
                />
                <label htmlFor="csv-file-input" className="cursor-pointer space-y-3 block">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto shadow-inner">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="font-semibold text-blue-600 hover:text-blue-700 text-sm">Upload a CSV file</span>
                    <span className="text-slate-500 text-sm"> or drag and drop here</span>
                  </div>
                  <p className="text-xs text-slate-400">Supports standard comma-separated institutional sheets</p>
                </label>
              </div>

              {/* Paste CSV Textarea Fallback */}
              <div>
                <label className="block text-xs font-semibold tracking-wider text-slate-700 uppercase mb-1.5">
                  Or Paste CSV Content Directly
                </label>
                <textarea
                  rows="6"
                  placeholder={importType === 'student' ? studentTemplate : facultyTemplate}
                  value={csvText}
                  onChange={(e) => setCsvText(e.target.value)}
                  className="block w-full px-4 py-3 text-xs font-mono border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 resize-none bg-slate-900 text-slate-100"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handlePreview}
                  disabled={loading || !csvText.trim()}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl shadow-lg shadow-blue-500/20 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {loading ? 'Validating CSV...' : 'Preview & Validate Records'} <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Validation Preview Table */}
          {previewData && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <div className="text-xs font-semibold text-slate-400 uppercase">Total Rows</div>
                  <div className="text-2xl font-bold text-slate-900 mt-1">{previewData.totalRows}</div>
                </div>
                <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                  <div className="text-xs font-semibold text-emerald-600 uppercase">Valid Rows (Ready)</div>
                  <div className="text-2xl font-bold text-emerald-700 mt-1">{previewData.validRows}</div>
                </div>
                <div className="bg-rose-50 p-4 rounded-xl border border-rose-100">
                  <div className="text-xs font-semibold text-rose-600 uppercase">Invalid Rows (Errors)</div>
                  <div className="text-2xl font-bold text-rose-700 mt-1">{previewData.invalidRows}</div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto max-h-96">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-100 text-xs font-semibold text-slate-700 uppercase tracking-wider sticky top-0">
                        <th className="py-3 px-4">Row</th>
                        <th className="py-3 px-4">Identifier</th>
                        <th className="py-3 px-4">Name</th>
                        <th className="py-3 px-4">Email</th>
                        <th className="py-3 px-4">Department / Details</th>
                        <th className="py-3 px-4">Validation Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs font-mono">
                      {previewData.rows.map((r) => (
                        <tr key={r.rowNumber} className={r.isValid ? 'bg-white hover:bg-slate-50' : 'bg-rose-50/50 hover:bg-rose-50'}>
                          <td className="py-3 px-4 font-bold text-slate-500">#{r.rowNumber}</td>
                          <td className="py-3 px-4 font-semibold text-slate-900">{r.data.studentId || r.data.employeeId}</td>
                          <td className="py-3 px-4 text-slate-800">{r.data.name}</td>
                          <td className="py-3 px-4 text-slate-600">{r.data.email}</td>
                          <td className="py-3 px-4 text-slate-600">
                            {importType === 'student' ? `${r.data.department} (${r.data.course})` : `${r.data.department} - ${r.data.designation}`}
                          </td>
                          <td className="py-3 px-4">
                            {r.isValid ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200 font-sans">
                                <CheckCircle2 className="w-3 h-3" /> Valid
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-rose-100 text-rose-800 border border-rose-200 font-sans" title={r.errors.join(', ')}>
                                <XCircle className="w-3 h-3" /> {r.errors.join('; ')}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setPreviewData(null)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Upload Different File
                </button>

                <button
                  type="button"
                  onClick={handleExecuteImport}
                  disabled={executing || previewData.validRows === 0}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm rounded-xl shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {executing ? 'Executing Batch Import...' : `Confirm & Import ${previewData.validRows} Valid Records`}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminBulkImport;
