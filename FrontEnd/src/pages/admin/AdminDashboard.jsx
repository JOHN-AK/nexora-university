import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Users, GraduationCap, Building2, BookOpen, ArrowUpRight, TrendingUp, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../../services/api';

/**
 * Premium Admin Dashboard with dynamic API stat loading & Framer Motion animations
 */
const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    studentsCount: 0,
    facultyCount: 0,
    departmentsCount: 0,
    coursesCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const [studentsRes, facultyRes, deptRes, courseRes] = await Promise.all([
          api.get('/students'),
          api.get('/faculty'),
          api.get('/departments'),
          api.get('/courses'),
        ]);

        const studentsData = studentsRes.data.data;
        const totalStudents = studentsData?.total || (Array.isArray(studentsData) ? studentsData.length : (studentsData?.students?.length || 0));
        const facultyData = facultyRes.data.data || [];
        const deptData = deptRes.data.data || [];
        const courseData = courseRes.data.data || [];

        setStats({
          studentsCount: totalStudents,
          facultyCount: facultyData.length,
          departmentsCount: deptData.length,
          coursesCount: courseData.length,
        });
      } catch (err) {
        console.error('Failed to fetch dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden"
      >
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-blue-600/10 blur-3xl pointer-events-none" />
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
          <ShieldCheck className="w-3.5 h-3.5" /> Executive Control Centre
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold mt-4">Welcome back, Administrator</h1>
        <p className="mt-2 text-slate-300 text-sm max-w-2xl leading-relaxed">
          System health is optimal. Enforce security configurations, provision users via bulk imports, and maintain academic structures with complete audit transparency.
        </p>
      </motion.div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Enrolled</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">{loading ? '...' : stats.studentsCount}</p>
            <span className="text-xs text-emerald-600 font-medium flex items-center gap-1 mt-1">
              <TrendingUp className="w-3.5 h-3.5" /> Active records
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 shadow-inner">
            <Users className="w-6 h-6" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Faculty Staff</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">{loading ? '...' : stats.facultyCount}</p>
            <span className="text-xs text-indigo-600 font-medium flex items-center gap-1 mt-1">
              Teaching faculty & HODs
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-inner">
            <GraduationCap className="w-6 h-6" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Departments</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">{loading ? '...' : stats.departmentsCount}</p>
            <span className="text-xs text-slate-500 font-medium flex items-center gap-1 mt-1">
              Academic units
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-600 shadow-inner">
            <Building2 className="w-6 h-6" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Active Programs</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">{loading ? '...' : stats.coursesCount}</p>
            <span className="text-xs text-emerald-600 font-medium flex items-center gap-1 mt-1">
              Degree programs
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 shadow-inner">
            <BookOpen className="w-6 h-6" />
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm"
      >
        <h2 className="text-lg font-bold text-slate-900 mb-4">Quick Management Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            onClick={() => navigate('/admin/students/new')}
            className="p-5 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50/40 transition-all group flex items-center justify-between text-left cursor-pointer"
          >
            <div>
              <p className="font-semibold text-slate-900 text-sm group-hover:text-blue-600 transition-colors">Enroll New Student</p>
              <p className="text-xs text-slate-500 mt-0.5">Single student provisioning</p>
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
          </button>

          <button
            onClick={() => navigate('/admin/faculty/new')}
            className="p-5 rounded-xl border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/40 transition-all group flex items-center justify-between text-left cursor-pointer"
          >
            <div>
              <p className="font-semibold text-slate-900 text-sm group-hover:text-indigo-600 transition-colors">Add Faculty Member</p>
              <p className="text-xs text-slate-500 mt-0.5">Faculty account onboarding</p>
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
          </button>

          <button
            onClick={() => navigate('/admin/accounts/import')}
            className="p-5 rounded-xl border border-slate-100 hover:border-emerald-200 hover:bg-emerald-50/40 transition-all group flex items-center justify-between text-left cursor-pointer"
          >
            <div>
              <p className="font-semibold text-slate-900 text-sm group-hover:text-emerald-600 transition-colors">Bulk CSV Import</p>
              <p className="text-xs text-slate-500 mt-0.5">Batch upload records</p>
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 transition-colors" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminDashboard;
