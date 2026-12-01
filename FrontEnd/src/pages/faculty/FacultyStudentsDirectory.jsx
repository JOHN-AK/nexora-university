import React, { useState, useEffect } from 'react';
import { Search, Users, Mail, UserCheck, AlertTriangle, ArrowUpRight } from 'lucide-react';
import api from '../../services/api';

/**
 * Faculty Student Directory Component
 * Allows faculty to search and review students enrolled in the university.
 */
const FacultyStudentsDirectory = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const res = await api.get('/students');
      setStudents(res.data.data?.students || res.data.students || []);
    } catch (err) {
      console.error('Failed to fetch student directory:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredStudents = students.filter(s =>
    s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Student Directory</h1>
        <p className="text-sm text-slate-500 mt-1">Review student roster, institutional email addresses, and academic standing.</p>
      </div>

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
          Total Students: <span className="text-slate-900 font-bold">{students.length}</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-4 px-6">Student ID & Name</th>
                <th className="py-4 px-6">Institutional Email</th>
                <th className="py-4 px-6">Department</th>
                <th className="py-4 px-6">Academic Year</th>
                <th className="py-4 px-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-slate-500">Loading student directory...</td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-slate-500">No student records found.</td>
                </tr>
              ) : (
                filteredStudents.map((student) => {
                  const status = student.status || student.userId?.accountStatus || 'active';
                  return (
                    <tr key={student._id} className="hover:bg-slate-50/60 transition-colors">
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

export default FacultyStudentsDirectory;
