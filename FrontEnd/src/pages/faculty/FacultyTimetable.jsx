import React, { useState, useEffect } from 'react';
import { Calendar, Building, Clock, Users } from 'lucide-react';
import api from '../../services/api';

/**
 * Faculty Timetable Component
 * Displays authenticated faculty member's weekly teaching schedule.
 */
const FacultyTimetable = () => {
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTimetable();
  }, []);

  const fetchTimetable = async () => {
    setLoading(true);
    try {
      const res = await api.get('/timetable');
      setTimetable(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch faculty timetable:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Teaching Schedule</h1>
        <p className="text-sm text-slate-500 mt-1">Review your weekly assigned lecture slots, classrooms, and courses.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-4 px-6">Day & Time</th>
                <th className="py-4 px-6">Course</th>
                <th className="py-4 px-6">Classroom</th>
                <th className="py-4 px-6">Department</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="4" className="py-12 text-center text-slate-500">Loading teaching schedule...</td>
                </tr>
              ) : timetable.length === 0 ? (
                <tr>
                  <td colSpan="4" className="py-12 text-center text-slate-500">No classes assigned to your schedule yet.</td>
                </tr>
              ) : (
                timetable.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-bold text-slate-900">{item.dayOfWeek}</div>
                      <div className="text-xs font-medium text-blue-600 mt-0.5">{item.startTime} - {item.endTime}</div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-semibold text-slate-900">{item.course?.name}</div>
                      <div className="text-xs font-mono text-slate-500">{item.course?.courseCode}</div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-bold text-slate-800">
                        <Building className="w-3 h-3 text-slate-500" />
                        {item.classroom?.roomNumber} ({item.classroom?.building})
                      </span>
                    </td>
                    <td className="py-4 px-6 text-slate-600 font-medium">
                      {item.department?.name}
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

export default FacultyTimetable;