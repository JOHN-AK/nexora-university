import React, { useState, Suspense } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { GraduationCap, Lock, Mail, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { LoginScene3D } from '../../components/LoginScene3D';

/**
 * Premium 600px Circular Glassmorphism Login Page Component
 */
const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await login(email, password);

      if (result.success) {
        const destination = location.state?.from?.pathname;
        if (destination) {
          navigate(destination, { replace: true });
        } else {
          const roleDashboards = {
            admin: '/admin/dashboard',
            faculty: '/faculty/dashboard',
            student: '/student/dashboard',
          };
          navigate(roleDashboards[result.role] || '/', { replace: true });
        }
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-black">
      {/* Immersive 3D Canvas Background (Untouched wireframe waves) */}
      <Suspense fallback={<div className="absolute inset-0 bg-black" />}>
        <LoginScene3D />
      </Suspense>

      {/* Subtle Gradient Vignette Overlay for Depth */}
      <div className="absolute inset-0 bg-radial-gradient from-transparent via-black/40 to-black/80 pointer-events-none" />

      {/* Perfect Circular Glassmorphism Panel Container */}
      <div className="relative z-10 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="w-[340px] h-[340px] sm:w-[480px] sm:h-[480px] lg:w-[560px] lg:h-[560px] rounded-full bg-slate-900/45 backdrop-blur-[24px] border border-white/15 shadow-[0_0_80px_rgba(236,72,153,0.15),inset_0_0_40px_rgba(59,130,246,0.1)] flex flex-col items-center justify-center p-6 sm:p-12 relative overflow-hidden"
          style={{ aspectRatio: '1 / 1' }}
        >
          {/* Internal Lighting Highlights */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-48 h-12 bg-cyan-400/20 blur-2xl pointer-events-none" />
          <div className="absolute bottom-4 right-10 w-40 h-12 bg-purple-500/20 blur-2xl pointer-events-none" />

          {/* Inner Content Wrapper restricted to ~65% width to prevent border collision */}
          <div className="w-[72%] sm:w-[65%] max-w-[340px] flex flex-col items-center text-center space-y-3 sm:space-y-4 my-auto">

            {/* Header */}
            <div className="space-y-1">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white mx-auto shadow-lg shadow-blue-500/30 ring-1 ring-white/20">
                <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h2 className="text-lg sm:text-2xl font-extrabold text-white tracking-tight">LOGIN</h2>
              <p className="text-[10px] sm:text-xs text-slate-300 font-medium tracking-wide">
                Nexora University Portal
              </p>
            </div>

            {error && (
              <div className="w-full p-2 rounded-xl bg-rose-500/20 border border-rose-500/30 text-[11px] text-rose-200 text-center font-medium">
                {error}
              </div>
            )}

            <form className="w-full space-y-3" onSubmit={handleSubmit}>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your institutional email"
                  className="w-full pl-9 pr-3 py-2 sm:py-2.5 text-xs sm:text-sm bg-teal-950/40 border border-white/20 rounded-full text-white placeholder-slate-400 focus:ring-2 focus:ring-cyan-400/40 focus:border-cyan-400 outline-none transition-all shadow-inner"
                />
              </div>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-9 pr-3 py-2 sm:py-2.5 text-xs sm:text-sm bg-teal-950/40 border border-white/20 rounded-full text-white placeholder-slate-400 focus:ring-2 focus:ring-cyan-400/40 focus:border-cyan-400 outline-none transition-all shadow-inner"
                />
              </div>

              <div className="flex items-center justify-between text-[11px] px-1 text-slate-300">
                <span>Remember me</span>
                <Link to="/activate" className="font-semibold text-cyan-300 hover:text-white transition-colors">
                  Activate Account
                </Link>
              </div>

              <div className="pt-1">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 sm:py-3 px-4 rounded-full text-xs sm:text-sm font-bold text-white bg-transparent border border-cyan-400/70 hover:border-magenta-500 hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>LOGIN</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </form>

          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;
