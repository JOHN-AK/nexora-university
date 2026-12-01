import React, { useState, useEffect } from 'react';
import { Save, Eye, EyeOff, Search, FileSpreadsheet, Users, Award, CheckCircle2, XCircle } from 'lucide-react';
import api from '../../services/api';

/**
 * Admin Results Entry & Publication Portal Component
 * Allows Admins to enter examination results, verify them, and publish to students.
 */
const AdminResults = () => {
  const [examinations, setExaminations] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState('');
  const [courseStudents, setCourseStudents] = useState([]);
  const [resultsMap, setResultsMap] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Load exams on mount
  useEffect(() => {
    fetchExaminations();
  }, []);

  // When exam selected, fetch course students and existing results
  useEffect(() => {
    if (selectedExamId) {
      const exam = examinations.find(e => e._id === selectedExamId);
      if (exam && exam.course) {
        fetchStudentsAndResults(selectedExamId, exam.course._id || exam.course);
      }
    } else {
      setCourseStudents([]);
      setResultsMap({});
    }
  }, [selectedExamId]);

  const fetchExaminations = async () => {
    try {
      const res = await api.get('/examinations');
      setExaminations(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch examinations:', err);
    }
  };

  const fetchStudentsAndResults = async (examId, courseId) => {
    setLoading(true);
    try {
      // Fetch enrolled students for the course
      const studentsRes = await api.get(`/results/course-students?courseId=${courseId}`);
      const students = studentsRes.data.data || [];
      setCourseStudents(students);

      // Fetch existing results for this exam
      const resultsRes = await api.get(`/results?examinationId=${examId}`);
      const existingResults = resultsRes.data.data || [];

      const map = {};
      existingResults.forEach(r => {
        map[r.student._id] = r.obtainedMarks;
      });
      setResultsMap(map);
    } catch (err) {
      console.error('Failed to fetch students or existing results:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkChange = (studentId, value) => {
    // Allow empty or numeric string
    const val = value === '' ? '' : Number(value);
    setResultsMap(prev => ({
      ...prev,
      [studentId]: val,
    }));
  };

  const handleSaveResults = async () => {
    const selectedExam = examinations.find(e => e._id === selectedExamId);
    if (!selectedExam) return;

    // Build payload
    const payloadResults = [];
    for (const [studentId, marks] of Object.entries(resultsMap)) {
      if (marks === '' || isNaN(marks)) continue;
      payloadResults.push({
        studentId,
        obtainedMarks: Number(marks),
      });
    }

    if (payloadResults.length === 0) {
      alert('Please enter at least one student mark before saving.');
      return;
    }

    setSaving(true);
    try {
      await api.post('/results/enter', {
        examinationId: selectedExamId,
        results: payloadResults,
      });
      alert('Results saved successfully!');
    } catch (err) {
      alert('Failed to save results: ' + (err.response?.data?.message || 'Unknown error'));
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async () => {
    if (!selectedExamId) return;
    try {
      await api.patch(`/results/publish/${selectedExamId}`);
      // Refresh exam list to reflect publication status change
      fetchExaminations();
    } catch (err) {
      alert('Failed to toggle publication status: ' + (err.response?.data?.message || 'Unknown error'));
    }
  };

  const currentExam = examinations.find(e => e._id === selectedExamId);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Examination Results & Publication</h1>
          <p className="text-sm text-slate-500 mt-1">Enter, verify, and securely publish student examination grades to the student portal.</p>
        </div>
      </div>

      {/* Exam Selector & Action Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-end gap-4 justify-between">
        <div className="flex-1 max-w-xl">
          <label className="block text-xs font-semibold tracking-wider text-slate-700 uppercase mb-1.5">
            Select Examination to Manage
          </label>
          <select
            value={selectedExamId}
            onChange={(e) => setSelectedExamId(e.target.value)}
            className="block w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-white"
          >
            <option value="">-- Choose an Examination --</option>
            {examinations.map(exam => (
              <option key={exam._id} value={exam._id}>
                {exam.examName} ({exam.course?.courseCode} - {new Date(exam.examDate).toLocaleDateString()})
              </option>
            ))}
          </select>
        </div>

        {currentExam && (
          <div className="flex items-center gap-3">
            <button
              onClick={handleTogglePublish}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl border transition-colors ${
                currentExam.isPublished
                  ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                  : 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
              }`}
            >
              {currentExam.isPublished ? (
                <>
                  <EyeOff className="w-4 h-4" />
                  Unpublish Results
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4" />
                  Publish Results to Students
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {currentExam && (
        <>
          {/* Exam Meta & Grading Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Course</div>
              <div className="text-lg font-bold text-slate-900 mt-1">
                {currentExam.course?.courseCode} - {currentExam.course?.name}
              </div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Maximum Marks</div>
              <div className="text-2xl font-extrabold text-blue-700 mt-1">{currentExam.maxMarks}</div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Passing Marks</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1">{currentExam.passingMarks}</div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Enrolled Students</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1">{courseStudents.length}</div>
            </div>
          </div>

          {/* Results Table & Entry */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h2 className="text-base font-bold text-slate-900">Student Marks Entry Sheet</h2>
              <button
                onClick={handleSaveResults}
                disabled={saving || loading}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Marks'}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    <th className="py-4 px-6">Student Name & ID</th>
                    <th className="py-4 px-6">Obtained Marks (/ {currentExam.maxMarks})</th>
                    <th className="py-4 px-6">Real-time Grade & Status Preview</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {loading ? (
                    <tr>
                      <td colSpan="3" className="py-12 text-center text-slate-500">Loading enrolled students...</td>
                    </tr>
                  ) : courseStudents.length === 0 ? (
                    <tr>
                      <td colSpan="3" className="py-12 text-center text-slate-500">No students enrolled in this course.</td>
                    </tr>
                  ) : (
                    courseStudents.map((student) => {
                      const marks = resultsMap[student._id];
                      const hasMarks = marks !== undefined && marks !== '' && !isNaN(marks);
                      const percentage = hasMarks ? (Number(marks) / currentExam.maxMarks) * 100 : 0;
                      const isPass = hasMarks && Number(marks) >= currentExam.passingMarks;

                      let grade = 'N/A';
                      if (hasMarks && isPass) {
                        if (percentage >= 90) grade = 'A+';
                        else if (percentage >= 80) grade = 'A';
                        else if (percentage >= 70) grade = 'B';
                        else if (percentage >= 60) grade = 'C';
                        else grade = 'D';
                      } else if (hasMarks) {
                        grade = 'F';
                      }

                      return (
                        <tr key={student._id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="py-4 px-6">
                            <div className="font-semibold text-slate-900">{student.fullName}</div>
                            <div className="text-xs font-mono text-slate-500">{student.studentId}</div>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-2 max-w-xs">
                              <input
                                type="number"
                                min="0"
                                max={currentExam.maxMarks}
                                value={marks === undefined ? '' : marks}
                                onChange={(e) => handleMarkChange(student._id, e.target.value)}
                                placeholder="0"
                                className="w-28 px-3 py-1.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 text-slate-900 font-medium"
                              />
                              <span className="text-xs text-slate-400 font-medium">/ {currentExam.maxMarks}</span>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            {hasMarks ? (
                              <div className="flex items-center gap-3">
                                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 text-xs font-bold text-slate-800">
                                  {grade}
                                </span>
                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                                  isPass
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                                }`}>
                                  {isPass ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                                  {isPass ? 'PASS' : 'FAIL'}
                                </span>
                                <span className="text-xs text-slate-500 font-medium">
                                  ({percentage.toFixed(1)}%)
                                </span>
                              </div>
                            ) : (
                              <span className="text-xs text-slate-400 italic">Awaiting marks entry</span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminResults;