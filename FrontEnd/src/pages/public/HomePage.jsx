import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ShieldCheck, Users, Award, ArrowRight, BookOpen, Building2, CheckCircle2, Sparkles, GraduationCap, Cpu } from 'lucide-react';
import { HeroScene } from '../../components/landing/HeroScene';

/**
 * Animated feature card with 3D hover tilt effect
 */
const TiltFeatureCard = ({ icon: Icon, iconBgColor, iconColor, title, description, delay, reducedMotion }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
      className="p-8 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-slate-800 shadow-2xl shadow-blue-950/40 hover:shadow-blue-900/60 transition-all duration-300 relative group text-left"
    >
      <div className={`w-14 h-14 rounded-2xl ${iconBgColor} flex items-center justify-center ${iconColor} mb-6 shadow-inner group-hover:scale-110 transition-transform duration-300`}>
        <Icon className="w-7 h-7" />
      </div>
      <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
      <p className="text-slate-300 leading-relaxed text-sm">
        {description}
      </p>
    </motion.div>
  );
};

/**
 * Nexora University Public Homepage Component
 * Immersive full-page 3D background with professional fictional university content.
 */
const HomePage = () => {
  const reducedMotion = useReducedMotion();

  return (
    <div className="relative min-h-screen bg-[#05060a] text-white overflow-x-hidden">
      {/* Persistent Full-Page 3D Background */}
      <React.Suspense
        fallback={
          <div
            aria-hidden="true"
            className="fixed inset-0 w-full h-full bg-[#05060a] z-0"
          />
        }
      >
        <HeroScene reducedMotion={reducedMotion} />
      </React.Suspense>

      {/* Layer 3: Website Content (Stratified above 3D Background) */}
      <div className="relative z-10 flex flex-col min-h-screen">

        {/* Hero Section */}
        <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-32 pb-24 text-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-white/10 backdrop-blur-md text-blue-300 border border-white/20 shadow-sm mb-6">
              <Sparkles className="w-4 h-4 text-blue-400" /> "Learn. Innovate. Lead."
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-5xl sm:text-7xl font-extrabold text-white tracking-tight leading-tight max-w-5xl mx-auto"
          >
            Discover Your Potential. <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-400 bg-clip-text text-transparent">
              Define Your Future.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-6 text-lg sm:text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed"
          >
            At Nexora University, we bring knowledge, technology and creativity together to prepare the next generation of thinkers, innovators and leaders.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              to="/courses"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-base shadow-xl shadow-blue-600/30 transition-all duration-200 transform hover:-translate-y-0.5 focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-950 focus:ring-blue-500"
            >
              <span>Explore Programs</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-white/10 hover:bg-white/15 text-white border border-white/20 font-semibold text-base shadow-sm backdrop-blur-md transition-all duration-200 focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-950 focus:ring-slate-400"
            >
              <span>Join Our Community</span>
            </Link>
          </motion.div>
        </section>

        {/* University Introduction Section */}
        <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="bg-slate-900/80 backdrop-blur-2xl rounded-3xl p-8 sm:p-14 border border-slate-800 shadow-2xl relative overflow-hidden text-center lg:text-left grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            <div className="lg:col-span-7 space-y-6">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                <Building2 className="w-3.5 h-3.5" /> A University Built for Tomorrow
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">Shaping Tomorrow Through Knowledge and Innovation</h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                Nexora University is a modern learning environment focused on academic excellence, practical education, research and innovation. We encourage students to think independently, explore new possibilities and develop the skills needed for a changing world.
              </p>
              <div className="pt-2">
                <h4 className="text-sm font-bold text-white mb-3">Our Core Mission & Objectives:</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex items-center gap-2.5 text-xs text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>Quality education via modern methods</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>Encouraging research & critical thinking</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>Developing practical professional skills</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>Inclusive, collaborative community</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center">
              <div className="w-full max-w-sm p-6 rounded-3xl bg-slate-950/70 border border-slate-800 space-y-4 shadow-xl text-left">
                <div className="w-12 h-12 rounded-2xl bg-blue-600/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white">Our Guiding Vision</h3>
                <p className="text-xs text-slate-300 italic leading-relaxed">
                  "To create a learning community that inspires innovation, develops responsible leaders and contributes positively to society."
                </p>
              </div>
            </div>
          </motion.div>
        </section>

        {/* University Highlights Section */}
        <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">University Highlights</h2>
            <p className="mt-3 text-slate-400 max-w-xl mx-auto text-sm">Discover what makes Nexora University a premier destination for ambitious scholars.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <TiltFeatureCard
              icon={Award}
              iconBgColor="bg-blue-500/20"
              iconColor="text-blue-400"
              title="Academic Excellence"
              description="Rigorous curricula crafted and taught by distinguished educators dedicated to student mentorship and mastery."
              delay={0.1}
              reducedMotion={reducedMotion}
            />

            <TiltFeatureCard
              icon={Cpu}
              iconBgColor="bg-indigo-500/20"
              iconColor="text-indigo-400"
              title="Innovation & Research"
              description="State-of-the-art laboratories and funding programs empowering students to pioneer breakthrough technological solutions."
              delay={0.2}
              reducedMotion={reducedMotion}
            />

            <TiltFeatureCard
              icon={BookOpen}
              iconBgColor="bg-emerald-500/20"
              iconColor="text-emerald-400"
              title="Industry-Oriented Learning"
              description="Real-world project experiences, internships, and corporate partnerships bridging classroom theory with practice."
              delay={0.3}
              reducedMotion={reducedMotion}
            />

            <TiltFeatureCard
              icon={Users}
              iconBgColor="bg-cyan-500/20"
              iconColor="text-cyan-400"
              title="Student Development"
              description="Comprehensive leadership seminars, career counseling, and vibrant student societies nurturing holistic growth."
              delay={0.4}
              reducedMotion={reducedMotion}
            />
          </div>
        </section>

        {/* Final Call to Action Section */}
        <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 mb-12 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-gradient-to-tr from-blue-900/60 via-indigo-950/80 to-slate-900 rounded-3xl p-10 sm:p-16 border border-blue-500/30 shadow-2xl relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.2),transparent_50%)] pointer-events-none" />
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">Begin Your Journey at Nexora</h2>
            <p className="mt-4 text-slate-300 text-base sm:text-lg max-w-2xl mx-auto">
              Explore our diverse degree programs or access the secure institutional portal today.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/courses"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-base shadow-xl shadow-blue-600/35 transition-all duration-200"
              >
                <span>Explore Programs</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-white/10 hover:bg-white/15 text-white border border-white/20 font-semibold text-base shadow-sm backdrop-blur-md transition-all duration-200"
              >
                <span>Access Portal</span>
              </Link>
            </div>
          </motion.div>
        </section>

      </div>
    </div>
  );
};

export default HomePage;
