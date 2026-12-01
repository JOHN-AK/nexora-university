import React, { useState, useEffect } from 'react';
import { BookOpen, Calendar, Clock, Building, Users, ArrowRight } from 'lucide-react';
import api from '../../services/api';

/**
 * Faculty My Classes Component
 * Displays authenticated faculty member's assigned courses and timetable schedule slots.
 */
const FacultyClasses = () => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyClasses();
  }, []);

  const fetchMyClasses = async () => {
    setLoading(true);
    try {
      // Fetch faculty timetable entries which contain courses, classrooms, department
      const res = await api.get('/timetable');
      setClasses(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch faculty classes:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Assigned Classes & Subjects</h1>
        <p className="text-sm text-slate-500 mt-1">Review your teaching assignments, lecture rooms, and enrolled student capacity.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-16 text-center text-slate-500 bg-white rounded-2xl border border-slate-100 shadow-sm">
            Loading assigned classes...
          </div>
        ) : classes.length === 0 ? (
          <div className="col-span-full py-16 text-center text-slate-500 bg-white rounded-2xl border border-slate-100 shadow-sm">
            No classes currently assigned to your teaching schedule.
          </div>
        ) : (
          classes.map((item) => (
            <div
              key={item._id}
              className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 font-mono text-xs font-bold border border-indigo-100">
                    {item.course?.courseCode || 'COURSE'}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    Sem {item.semester || 1}
                  </span>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900">{item.course?.name || 'Assigned Subject'}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">{item.department?.name || 'Academic Department'}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-2.5 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                  <span className="font-semibold text-slate-800">{item.dayOfWeek}, {item.startTime} - {item.endTime}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Building className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                  <span>Room {item.classroom?.roomNumber} ({item.classroom?.building})</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default FacultyClasses;
