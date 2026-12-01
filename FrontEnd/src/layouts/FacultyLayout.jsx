import React from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, LayoutDashboard, BookOpen, Users, Clock, Calendar, CheckSquare, Bell, User, LogOut } from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * Premium Faculty Layout Component with expanded Stage 2 sidebar navigation and Nexora branding
 */
const FacultyLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navSections = [
    {
      title: 'OVERVIEW',
      items: [
        { label: 'Dashboard', path: '/faculty/dashboard', icon: LayoutDashboard },
      ],
    },
    {
      title: 'TEACHING',
      items: [
        { label: 'My Classes', path: '/faculty/classes', icon: BookOpen },
        { label: 'Student Directory', path: '/faculty/students', icon: Users },
        { label: 'Timetable', path: '/faculty/timetable', icon: Clock },
        { label: 'Attendance', path: '/faculty/attendance', icon: Calendar },
      ],
    },
    {
      title: 'ASSESSMENT',
      items: [
        { label: 'Examinations & Grades', path: '/faculty/marks', icon: CheckSquare },
      ],
    },
    {
      title: 'COMMUNICATION',
      items: [
        { label: 'Announcements', path: '/faculty/announcements', icon: Bell },
      ],
    },
    {
      title: 'ACCOUNT',
      items: [
        { label: 'My Profile', path: '/faculty/profile', icon: User },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <aside className="w-64 bg-slate-900 text-white flex flex-col hidden md:flex border-r border-slate-800">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-base tracking-tight">Nexora Faculty</h1>
            <p className="text-xs text-slate-400">Teaching Portal</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-6 overflow-y-auto">
          {navSections.map((section, idx) => (
            <div key={idx} className="space-y-1">
              <p className="px-3 text-[10px] font-bold tracking-wider text-slate-400 uppercase mb-2">
                {section.title}
              </p>
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                    }`}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-3 py-2.5 mb-2 rounded-xl bg-slate-800/50">
            <div className="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xs border border-indigo-500/30">
              FC
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium text-white truncate">Faculty Member</p>
              <p className="text-xs text-slate-400 truncate">{user?.email || 'faculty@nexora.edu'}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 sticky top-0 z-30">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
            Faculty Portal Session
          </span>
          <span className="text-sm font-semibold text-slate-700">Nexora Faculty Console</span>
        </header>

        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default FacultyLayout;
