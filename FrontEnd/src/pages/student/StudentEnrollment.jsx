import React, { useState, useEffect } from 'react';
import { BookOpen, CheckCircle2, Lock, AlertCircle, Send, Check } from 'lucide-react';
import api from '../../services/api';

/**
 * Student Subject Enrollment Component
 * Allows students to view mandatory subjects, select electives per group, and permanently lock selections.
 * Automatically locks student's semester to their assigned profile semester so they cannot change it.
 */
const StudentEnrollment = () => {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [semester, setSemester] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [availableElectives, setAvailableElectives] = useState({});
  const [selectedElectives, setSelectedElectives] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    // Fetch student profile first to lock semester to their assigned profile semester
    const fetchStudentProfileAndEnrollment = async () => {
      setLoading(true);
      try {
        const profileRes = await api.get('/students/me');
        const student = profileRes.data.data;
        const studentSemester = student.semester || 5;
        setSemester(studentSemester);

        const res = await api.get(`/enrollments/me?semester=${studentSemester}`);
        const data = res.data.data;
        setEnrollment(data.enrollment);
        setAvailableElectives(data.availableElectives || {});

        if (data.enrollment?.subjects) {
          const electivesMap = {};
          data.enrollment.subjects.forEach(entry => {
            if (entry.enrollmentType === 'Elective' && entry.electiveGroup) {
              electivesMap[entry.electiveGroup] = entry.subject?._id || entry.subject;
            }
          });
          setSelectedElectives(electivesMap);
        }
      } catch (err) {
        console.error('Failed to fetch profile and enrollment:', err);
        setError(err.response?.data?.message || 'Failed to load enrollment details.');
      } finally {
        setLoading(false);
      }
    };

    fetchStudentProfileAndEnrollment();
  }, []);

  const handleSelectElective = (group, subjectId) => {
    if (enrollment?.status === 'LOCKED' || enrollment?.status === 'SUBMITTED') return;
    setSelectedElectives(prev => ({
      ...prev,
      [group]: subjectId,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    // Validate all elective groups have a selection
    const requiredGroups = Object.keys(availableElectives);
    for (const group of requiredGroups) {
      if (!selectedElectives[group]) {
        setError(`Please select one subject for elective group ${group}.`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await api.post('/enrollments/submit', {
        semester,
        selectedElectives,
      });
      setEnrollment(res.data.data);
      setSuccessMessage('Subject enrollment submitted and permanently locked successfully!');
    } catch (err) {
      console.error('Failed to submit enrollment:', err);
      setError(err.response?.data?.message || 'Failed to submit enrollment.');
    } finally {
      setSubmitting(false);
    }
  };

  const isLocked = enrollment?.status === 'LOCKED' || enrollment?.status === 'SUBMITTED';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Academic Subject Enrollment</h1>
          <p className="text-sm text-slate-500 mt-1">Review mandatory curriculum and select your assigned semester electives.</p>
        </div>

        <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Assigned Semester:</span>
          <span className="text-sm font-bold text-blue-600 font-mono">Semester {semester || '—'}</span>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700 font-medium flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-700 font-medium flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {isLocked && (
        <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-sm text-blue-800 font-medium flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-blue-600 flex-shrink-0" />
            <span>Enrollment is locked and submitted. Your subject choices are permanently registered.</span>
          </div>
          <span className="px-3 py-1 bg-blue-600 text-white text-xs font-bold rounded-full uppercase tracking-wider">
            {enrollment.status}
          </span>
        </div>
      )}

      {loading ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-100 text-center text-slate-500 shadow-sm">
          Loading curriculum & enrollment details...
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Mandatory Subjects Section */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-600" /> Mandatory Subjects (Auto-Assigned)
              </h2>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Required Core
              </span>
            </div>

            <div className="p-6 divide-y divide-slate-100">
              {enrollment?.subjects?.filter(s => s.enrollmentType === 'Mandatory').length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4">No mandatory subjects found for this semester.</p>
              ) : (
                enrollment?.subjects
                  ?.filter(s => s.enrollmentType === 'Mandatory')
                  .map((entry, idx) => (
                    <div key={idx} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-slate-900">{entry.subject?.name || 'Subject Name'}</div>
                        <div className="text-xs font-mono text-slate-500 mt-0.5">{entry.subject?.subjectCode}</div>
                      </div>
                      <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
                        Mandatory
                      </span>
                    </div>
                  ))
              )}
            </div>
          </div>

          {/* Elective Groups Sections */}
          {Object.keys(availableElectives).length === 0 ? (
            <div className="bg-white p-6 rounded-2xl border border-slate-100 text-center text-slate-500 shadow-sm">
              No elective options available for this semester.
            </div>
          ) : (
            Object.entries(availableElectives).map(([group, subjects]) => (
              <div key={group} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 bg-purple-50/50 flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-purple-600" /> Program Elective Group: {group}
                  </h2>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-purple-100 text-purple-700 border border-purple-200">
                    Select 1 Option
                  </span>
                </div>

                <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {subjects.map(sub => {
                    const isSelected = selectedElectives[group] === sub._id;
                    return (
                      <div
                        key={sub._id}
                        onClick={() => !isLocked && handleSelectElective(group, sub._id)}
                        className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                          isSelected
                            ? 'border-purple-600 bg-purple-50/40 shadow-sm ring-2 ring-purple-600/20'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        } ${isLocked ? 'cursor-default opacity-80' : ''}`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-mono font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded">
                              {sub.subjectCode}
                            </span>
                            {isSelected && (
                              <div className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center">
                                <Check className="w-3 h-3" />
                              </div>
                            )}
                          </div>
                          <h3 className="font-semibold text-slate-900 text-sm mt-2">{sub.name}</h3>
                        </div>
                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                          <span>Group: {group}</span>
                          <span className="font-medium text-slate-700">{isSelected ? 'Selected' : 'Click to select'}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}

          {/* Submit Action */}
          {!isLocked && Object.keys(availableElectives).length > 0 && (
            <div className="pt-4 flex items-center justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-lg shadow-blue-500/20 transition-all disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Submitting...' : 'Submit & Permanently Lock Selections'}</span>
              </button>
            </div>
          )}
        </form>
      )}
    </div>
  );
};

export default StudentEnrollment;
