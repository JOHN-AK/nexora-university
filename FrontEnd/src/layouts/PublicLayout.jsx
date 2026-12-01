import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { ShieldCheck, ArrowRight } from 'lucide-react';

/**
 * Premium Public Layout Component with unified professional dark-theme navigation
 */
const PublicLayout = () => {
  return (
    <div className="min-h-screen bg-[#05060a] text-white flex flex-col">
      {/* Unified Professional Navigation Header */}
      <header className="h-20 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-50 flex items-center justify-between px-6 sm:px-12">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20 ring-1 ring-blue-400/30 group-hover:scale-105 transition-transform">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight text-white group-hover:text-blue-400 transition-colors">Nexora</span>
            <span className="block text-[10px] text-slate-400 uppercase tracking-widest font-semibold">University</span>
          </div>
        </Link>

        <div className="flex items-center gap-6">
          <Link
            to="/about"
            className="hidden sm:inline-block text-sm font-semibold text-slate-300 hover:text-white transition-colors"
          >
            About
          </Link>
          <Link
            to="/courses"
            className="hidden sm:inline-block text-sm font-semibold text-slate-300 hover:text-white transition-colors"
          >
            Programs
          </Link>
          <Link
            to="/contact"
            className="hidden sm:inline-block text-sm font-semibold text-slate-300 hover:text-white transition-colors"
          >
            Contact
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-lg shadow-blue-600/30 transition-all duration-200 transform hover:-translate-y-0.5"
          >
            <span>Sign In</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-slate-950/90 backdrop-blur-xl py-12 px-6 text-xs text-slate-400 z-10 relative">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 text-left">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <span className="font-bold text-base text-white">Nexora University</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              "Learn. Innovate. Lead." — Shaping Tomorrow Through Knowledge and Innovation.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-white text-sm mb-3">Quick Links</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/courses" className="hover:text-white transition-colors">Degree Programs</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Administrative Contact</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white text-sm mb-3">Portals</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/login" className="hover:text-white transition-colors">Student & Faculty Login</Link></li>
              <li><Link to="/activate" className="hover:text-white transition-colors">Account Activation</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white text-sm mb-3">Security & Compliance</h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-2">
              Secured with institutional Role-Based and Attribute-Based Access Control.
            </p>
            <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold text-xs">
              <ShieldCheck className="w-3.5 h-3.5" /> RBAC / ABAC Protected
            </span>
          </div>
        </div>

        <div className="max-w-7xl mx-auto border-t border-white/10 pt-6 text-center text-slate-500">
          <p>© {new Date().getFullYear()} Nexora University / CCMS. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
