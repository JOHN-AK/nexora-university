import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, Award, BookOpen, AlertCircle, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';

/**
 * Student Personalized Examination Timetable Component (Phase 2)
 * Automatically fetches student profile to lock semester to assigned profile semester.
 */
const StudentExaminationTimetable = () => {
  const [semester, setSemester] = useState(null);
  const [timetableData, setTimetableData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfileAndTimetable = async () => {
      setLoading(true);
      setError('');
      try {
        const profileRes = await api.get('/students/me');
        const student = profileRes.data.data;
        const studentSemester = student.semester || 5;
        setSemester(studentSemester);

        const res = await api.get(`/examinations/my-timetable?semester=${studentSemester}`);
        setTimetableData(res.data.data);
      } catch (err) {
        console.error('Failed to fetch personalized timetable:', err);
        setError(err.response?.data?.message || 'Failed to load examination timetable. Please ensure your subject enrollment is completed and locked.');
        setTimetableData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileAndTimetable();
  }, []);

  const examinations = timetableData?.examinations || [];
  const mandatoryCount = examinations.filter(e => e.enrollmentType === 'Mandatory').length;
  const electiveCount = examinations.filter(e => e.enrollmentType === 'Elective').length;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Examination Timetable</h1>
          <p className="text-sm text-slate-500 mt-1">Your personalized End Semester Examination (ESE) schedule based on locked subject enrollment.</p>
        </div>

        <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Assigned Semester:</span>
          <span className="text-sm font-bold text-blue-600 font-mono">Semester {semester || '—'}</span>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-800 font-medium flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Examinations</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{examinations.length}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Calendar className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Mandatory Exams</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{mandatoryCount}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Elective Exams</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{electiveCount}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <BookOpen className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Timetable List */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Semester {semester || '—'} Examination Schedule</h2>
          <span className="text-xs font-mono font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            Session: {timetableData?.academicSession || '2026-2027'}
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-500">Loading personalized timetable...</div>
        ) : examinations.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="font-semibold text-slate-700">No published examination schedules found for Semester {semester}.</p>
            <p className="text-xs text-slate-400 mt-1">Please ensure subject enrollment is locked and examinations have been published by administration.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {examinations.map((exam) => {
              const dateObj = new Date(exam.examDate);
              const dateStr = dateObj.toLocaleDateString('en-IN', {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              });

              return (
                <div key={exam._id} className="p-6 hover:bg-slate-50/60 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 flex flex-col items-center justify-center text-blue-700 flex-shrink-0 shadow-sm">
                      <span className="text-xs font-bold uppercase">{dateObj.toLocaleString('en-IN', { month: 'short' })}</span>
                      <span className="text-lg font-extrabold">{dateObj.getDate()}</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-mono font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded">
                          {exam.subject?.subjectCode || 'EXAM'}
                        </span>
                        <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                          exam.enrollmentType === 'Mandatory'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-purple-50 text-purple-700 border border-purple-200'
                        }`}>
                          {exam.enrollmentType} {exam.electiveGroup ? `(${exam.electiveGroup})` : ''}
                        </span>
                        <span className="text-xs text-slate-500 capitalize bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                          {exam.examType}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-1">{exam.subject?.name || exam.examName}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">{exam.examName}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 lg:gap-6 text-xs text-slate-600 font-medium">
                    <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      <span>{dateStr}</span>
                    </div>
                    <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
                      <Clock className="w-4 h-4 text-slate-400" />
                      <span>{exam.startTime} — {exam.endTime} ({exam.durationMinutes} mins)</span>
                    </div>
                    <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
                      <MapPin className="w-4 h-4 text-slate-400" />
                      <span>Room: {exam.venue || 'Main Examination Hall'}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentExaminationTimetable;
