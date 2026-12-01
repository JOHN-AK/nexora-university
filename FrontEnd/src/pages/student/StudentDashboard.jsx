import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, ShieldCheck, BookOpen, Clock, Award } from 'lucide-react';

/**
 * Premium Student Dashboard
 */
const StudentDashboard = () => {
  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-800 rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden"
      >
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-white/10 blur-3xl pointer-events-none" />
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-white/20 text-white backdrop-blur-sm border border-white/30">
          <GraduationCap className="w-3.5 h-3.5" /> Student Academic Portal
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold mt-4">Welcome back, Student</h1>
        <p className="mt-2 text-blue-100 text-sm max-w-2xl leading-relaxed">
          Access your published semester results, review daily attendance rates, check your class schedule, and track tuition invoices.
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
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Attendance Rate</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">94.2%</p>
            <span className="text-xs text-emerald-600 font-medium flex items-center gap-1 mt-1">
              Above 75% threshold
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 shadow-inner">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Enrolled Courses</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">6</p>
            <span className="text-xs text-blue-600 font-medium flex items-center gap-1 mt-1">
              Current Semester
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 shadow-inner">
            <BookOpen className="w-6 h-6" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Fee Status</p>
            <p className="text-3xl font-bold text-emerald-600 mt-2">Paid</p>
            <span className="text-xs text-slate-500 font-medium flex items-center gap-1 mt-1">
              No pending dues
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 shadow-inner">
            <Award className="w-6 h-6" />
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default StudentDashboard;
