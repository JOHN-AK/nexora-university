import React from 'react';
import { motion } from 'framer-motion';
import { Building2, FlaskConical, Library, Laptop } from 'lucide-react';
import { HeroScene } from '../../components/landing/HeroScene';

/**
 * Nexora University Public About Page Component
 */
export const AboutPage = () => {
  return (
    <div className="relative min-h-screen bg-[#05060a] text-white overflow-x-hidden pt-12 pb-24">
      <React.Suspense fallback={<div className="fixed inset-0 bg-[#05060a] z-0" />}>
        <HeroScene />
      </React.Suspense>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-24">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-white/15 backdrop-blur-md text-blue-300 border border-white/20 shadow-sm">
              <Building2 className="w-4 h-4 text-blue-400" /> Institutional Heritage
            </span>
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }} className="text-4xl sm:text-6xl font-extrabold tracking-tight">
            About Nexora University
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }} className="text-slate-300 text-base sm:text-lg leading-relaxed">
            Learn. Innovate. Lead. Shaping tomorrow through cutting-edge knowledge, rigorous research, and empowering education.
          </motion.p>
        </div>

        {/* Our Story & Vision */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }} className="space-y-6">
            <h2 className="text-3xl font-bold tracking-tight text-white">Our Story</h2>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              Founded on the belief that higher education should be both intellectually rigorous and practically empowering, Nexora University has grown into a vibrant academic ecosystem. We unite ambitious scholars, experienced faculty, and forward-thinking researchers in an environment designed to push the boundaries of what is possible.
            </p>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              Our campus serves as a crucible for technological innovation, ethical leadership, and human-centered problem solving.
            </p>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }} className="bg-slate-900/80 backdrop-blur-2xl rounded-3xl p-8 border border-slate-800 shadow-2xl space-y-6">
            <div>
              <h3 className="text-xl font-bold text-blue-400 mb-2">Our Vision</h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                To create a learning community that inspires innovation, develops responsible leaders and contributes positively to society.
              </p>
            </div>
            <div className="pt-4 border-t border-slate-800">
              <h3 className="text-xl font-bold text-indigo-400 mb-2">Our Mission</h3>
              <ul className="space-y-2 text-slate-300 text-sm">
                <li className="flex items-center gap-2">✓ Deliver quality education through modern teaching methods.</li>
                <li className="flex items-center gap-2">✓ Encourage research, creativity and critical thinking.</li>
                <li className="flex items-center gap-2">✓ Develop practical skills and professional confidence.</li>
                <li className="flex items-center gap-2">✓ Build an inclusive and collaborative learning environment.</li>
              </ul>
            </div>
          </motion.div>
        </div>

        {/* Educational Approach & Facilities */}
        <div className="space-y-12">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold text-white tracking-tight">Campus & Student Experience</h2>
            <p className="mt-2 text-slate-400 text-sm">World-class facilities built to support immersive learning and collaborative research.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-slate-800 shadow-xl space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
                <Library className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Digital Library</h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                Extensive digital archives, academic journals, and high-speed reading rooms supporting advanced scholarship.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-slate-800 shadow-xl space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
                <FlaskConical className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Computer Laboratories</h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                State-of-the-art workstations equipped with advanced development environments, AI accelerators, and networking gear.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-slate-800 shadow-xl space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                <Laptop className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Modern Learning Spaces</h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                Ergonomically designed lecture theaters and collaborative seminar rooms optimized for interactive education.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
