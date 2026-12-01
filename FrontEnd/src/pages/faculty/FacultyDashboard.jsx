import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GraduationCap, Users, BookOpen, Calendar, Clock, CheckSquare, ArrowRight } from 'lucide-react';
import api from '../../services/api';

/**
 * Premium Faculty Dashboard with integrated quick actions and live statistics
 */
const FacultyDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ classesCount: 0, studentsCount: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [timetableRes, studentsRes] = await Promise.all([
          api.get('/timetable'),
          api.get('/admin/students'),
        ]);
        setStats({
          classesCount: (timetableRes.data.data || []).length,
          studentsCount: (studentsRes.data.students || []).length,
        });
      } catch (err) {
        console.error('Failed to load faculty dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const quickActions = [
    { label: 'My Classes', description: 'View assigned courses and lecture schedules', path: '/faculty/classes', icon: BookOpen, color: 'bg-indigo-50 text-indigo-600 border-indigo-100' },
    { label: 'Student Directory', description: 'Search and review student roster', path: '/faculty/students', icon: Users, color: 'bg-blue-50 text-blue-600 border-blue-100' },
    { label: 'Mark Attendance', description: 'Record daily attendance for classes', path: '/faculty/attendance', icon: Calendar, color: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
    { label: 'Teaching Schedule', description: 'Inspect weekly timetable slots', path: '/faculty/timetable', icon: Clock, color: 'bg-amber-50 text-amber-600 border-amber-100' },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden"
      >
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-indigo-600/20 blur-3xl pointer-events-none" />
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
          <Users className="w-3.5 h-3.5" /> Faculty Teaching Portal
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold mt-4">Welcome back, Professor</h1>
        <p className="mt-2 text-indigo-100 text-sm max-w-2xl leading-relaxed">
          Manage your assigned classes, record daily attendance, review student directories, and stay updated with institutional notices.
        </p>
      </motion.div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Assigned Classes</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">{loading ? '...' : stats.classesCount}</p>
            <span className="text-xs text-indigo-600 font-medium flex items-center gap-1 mt-1">
              Active timetable slots
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-inner">
            <Calendar className="w-6 h-6" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Students</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">{loading ? '...' : stats.studentsCount}</p>
            <span className="text-xs text-blue-600 font-medium flex items-center gap-1 mt-1">
              Enrolled university roster
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 shadow-inner">
            <Users className="w-6 h-6" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Academic Status</p>
            <p className="text-3xl font-bold text-emerald-600 mt-2">Active</p>
            <span className="text-xs text-emerald-600 font-medium flex items-center gap-1 mt-1">
              All systems operational
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 shadow-inner">
            <CheckSquare className="w-6 h-6" />
          </div>
        </motion.div>
      </div>

      {/* Quick Action Cards */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Quick Navigation & Management</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickActions.map((action, idx) => {
            const Icon = action.icon;
            return (
              <div
                key={idx}
                onClick={() => navigate(action.path)}
                className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-indigo-100 transition-all cursor-pointer flex flex-col justify-between space-y-4 group"
              >
                <div className="space-y-3">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border shadow-inner ${action.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{action.label}</h3>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">{action.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-xs font-semibold text-indigo-600 pt-2">
                  <span>Access portal</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default FacultyDashboard;
