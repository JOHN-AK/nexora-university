import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck, ArrowRight, BookOpen, Cpu, Network, Cog, Briefcase, Laptop, Atom, Layers, FlaskConical, Building, Zap } from 'lucide-react';
import { HeroScene } from '../../components/landing/HeroScene';

/**
 * Nexora University Public Programs Page Component
 * Updated with the complete list of 19 official degree programs shown in the prospectus.
 */
export const ProgramsPage = () => {
  const programsList = [
    {
      id: 1,
      name: 'Computer Engineering',
      code: 'CE',
      degree: 'Bachelor of Technology (B.Tech)',
      duration: '4 years',
      icon: Cpu,
      description: 'Focuses on the design, development, and integration of computer hardware and software systems.',
      learningAreas: ['Digital Logic', 'Computer Architecture', 'Microprocessors', 'Embedded Systems'],
    },
    {
      id: 2,
      name: 'Computer Science & Engineering',
      code: 'CSE',
      degree: 'Bachelor of Technology (B.Tech)',
      duration: '4 years',
      icon: Cpu,
      description: 'Comprehensive study of algorithms, software engineering, operating systems, and core computing foundations.',
      learningAreas: ['Data Structures & Algorithms', 'Operating Systems', 'Software Engineering', 'Database Systems'],
    },
    {
      id: 3,
      name: 'Computer Science & Engineering Artificial Intelligence',
      code: 'CSE-AI',
      degree: 'Bachelor of Technology (B.Tech)',
      duration: '4 years',
      icon: Cpu,
      description: 'Advanced engineering track focused on neural networks, cognitive computing, and intelligent agents.',
      learningAreas: ['Neural Networks', 'Natural Language Processing', 'Computer Vision', 'Cognitive Systems'],
    },
    {
      id: 4,
      name: 'Computer Science & Engineering (AI & DS)',
      code: 'CSE-AIDS',
      degree: 'Bachelor of Technology (B.Tech)',
      duration: '4 years',
      icon: Network,
      description: 'Combines artificial intelligence with large-scale data science, predictive modeling, and statistical analytics.',
      learningAreas: ['Big Data Analytics', 'Predictive Modeling', 'Data Visualization', 'Statistical Learning'],
    },
    {
      id: 5,
      name: 'Computer Science & Engineering (AI & ML)',
      code: 'CSE-AIML',
      degree: 'Bachelor of Technology (B.Tech)',
      duration: '4 years',
      icon: Cpu,
      description: 'Specialized focus on machine learning algorithms, deep learning architectures, and pattern recognition.',
      learningAreas: ['Deep Learning', 'Reinforcement Learning', 'Pattern Recognition', 'Applied ML'],
    },
    {
      id: 6,
      name: 'Computer Science & Engineering Cyber Security',
      code: 'CSE-CCS',
      degree: 'Bachelor of Technology (B.Tech)',
      duration: '4 years',
      icon: ShieldCheck,
      description: 'Rigorous training in cryptography, ethical hacking, network defense, and secure software design.',
      learningAreas: ['Cryptographic Protocols', 'Ethical Hacking', 'Network Security', 'Incident Response'],
    },
    {
      id: 7,
      name: 'Information & Communication Technology',
      code: 'ICT',
      degree: 'Bachelor of Technology (B.Tech)',
      duration: '4 years',
      icon: Network,
      description: 'Integrates telecommunications, networking infrastructure, and modern web applications.',
      learningAreas: ['Wireless Communications', 'Cloud Infrastructure', 'Network Routing', 'Full-Stack Web'],
    },
    {
      id: 8,
      name: 'Electronics and Communication Engineering',
      code: 'ECE',
      degree: 'Bachelor of Technology (B.Tech)',
      duration: '4 years',
      icon: Zap,
      description: 'Explores electronic circuits, signal processing, communication systems, and microelectronics.',
      learningAreas: ['Analog & Digital Circuits', 'Signal Processing', 'Antenna Theory', 'Communication Systems'],
    },
    {
      id: 9,
      name: 'Electronics and Communication Engineering - AI & ML',
      code: 'ECE-AIML',
      degree: 'Bachelor of Technology (B.Tech)',
      duration: '4 years',
      icon: Zap,
      description: 'Applies machine learning models to smart electronic devices, edge AI, and signal recognition.',
      learningAreas: ['Edge AI', 'Smart Sensors', 'Signal Recognition', 'Embedded ML'],
    },
    {
      id: 10,
      name: 'Electronics and Communication Engineering - VLSI',
      code: 'ECE-VLSI',
      degree: 'Bachelor of Technology (B.Tech)',
      duration: '4 years',
      icon: Layers,
      description: 'Specialized design and verification of very-large-scale integration semiconductor chips.',
      learningAreas: ['CMOS VLSI Design', 'Verilog/VHDL', 'ASIC Verification', 'Semiconductor Physics'],
    },
    {
      id: 11,
      name: 'Bioinformatics',
      code: 'BIO',
      degree: 'Bachelor of Technology (B.Tech)',
      duration: '4 years',
      icon: Atom,
      description: 'Applies computational techniques, algorithms, and data science to molecular biology and genomics.',
      learningAreas: ['Genomic Sequencing', 'Computational Biology', 'Protein Modeling', 'Bio-Databases'],
    },
    {
      id: 12,
      name: 'Chemical Engineering',
      code: 'CHEM',
      degree: 'Bachelor of Technology (B.Tech)',
      duration: '4 years',
      icon: FlaskConical,
      description: 'Study of chemical processes, reaction engineering, thermodynamics, and sustainable material production.',
      learningAreas: ['Process Dynamics', 'Thermodynamics', 'Reaction Engineering', 'Transport Phenomena'],
    },
    {
      id: 13,
      name: 'Civil Engineering',
      code: 'CIVIL',
      degree: 'Bachelor of Technology (B.Tech)',
      duration: '4 years',
      icon: Building,
      description: 'Design, construction, and maintenance of infrastructure, structural systems, and sustainable cities.',
      learningAreas: ['Structural Analysis', 'Geotechnical Engineering', 'Transportation Systems', 'Environmental Engineering'],
    },
    {
      id: 14,
      name: 'Electrical Engineering',
      code: 'EE',
      degree: 'Bachelor of Technology (B.Tech)',
      duration: '4 years',
      icon: Zap,
      description: 'Focuses on electrical power systems, renewable energy grids, electrical machines, and control theory.',
      learningAreas: ['Power Systems', 'Renewable Energy Grids', 'Control Systems', 'Electrical Machines'],
    },
    {
      id: 15,
      name: 'Mechanical Engineering',
      code: 'ME',
      degree: 'Bachelor of Technology (B.Tech)',
      duration: '4 years',
      icon: Cog,
      description: 'Foundational study of mechanics, thermodynamics, fluid dynamics, and automated manufacturing systems.',
      learningAreas: ['Fluid Mechanics', 'Thermodynamics', 'Machine Design', 'Manufacturing Processes'],
    },
    {
      id: 16,
      name: 'Mechanical Engineering Robotics & Automation',
      code: 'ME-RA',
      degree: 'Bachelor of Technology (B.Tech)',
      duration: '4 years',
      icon: Cog,
      description: 'Specializes in robotic kinematics, automated assembly lines, mechatronics, and industrial actuators.',
      learningAreas: ['Robotic Kinematics', 'Mechatronics', 'Industrial Automation', 'Actuators & Sensors'],
    },
    {
      id: 17,
      name: 'Mechanical Engineering AI & ML',
      code: 'ME-AIML',
      degree: 'Bachelor of Technology (B.Tech)',
      duration: '4 years',
      icon: Cog,
      description: 'Integrates machine learning with mechanical system optimization, predictive maintenance, and smart design.',
      learningAreas: ['Predictive Maintenance', 'Smart Design Optimization', 'IoT in Manufacturing', 'Data-Driven Mechanics'],
    },
    {
      id: 18,
      name: 'BS in AI & ML',
      code: 'BS-AIML',
      degree: 'Bachelor of Science (BS)',
      duration: '4 years',
      icon: Cpu,
      description: 'Rigorous science-focused curriculum in artificial intelligence, machine learning theory, and cognitive science.',
      learningAreas: ['AI Theory', 'Cognitive Modeling', 'Advanced Statistics', 'Machine Learning Research'],
    },
    {
      id: 19,
      name: 'BS in AI & DS',
      code: 'BS-AIDS',
      degree: 'Bachelor of Science (BS)',
      duration: '4 years',
      icon: Network,
      description: 'Science-based degree emphasizing computational data science, probabilistic modeling, and intelligent analytics.',
      learningAreas: ['Probabilistic Modeling', 'Data Mining', 'Computational Statistics', 'Algorithmic Data Science'],
    },
  ];

  return (
    <div className="relative min-h-screen bg-[#05060a] text-white overflow-x-hidden pt-12 pb-24">
      {/* Background 3D Constellation */}
      <React.Suspense fallback={<div className="fixed inset-0 bg-[#05060a] z-0" />}>
        <HeroScene />
      </React.Suspense>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Header Banner */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-white/15 backdrop-blur-md text-blue-300 border border-white/20 shadow-sm">
              <BookOpen className="w-4 h-4 text-blue-400" /> Academic Prospectus
            </span>
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }} className="text-4xl sm:text-6xl font-extrabold tracking-tight">
            World-Class Degree Programs
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }} className="text-slate-300 text-base sm:text-lg leading-relaxed">
            Explore Nexora University's complete prospectus of 19 undergraduate and professional engineering and science programs.
          </motion.p>
        </div>

        {/* Programs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {programsList.map((prog, idx) => {
            const IconComponent = prog.icon;
            return (
              <motion.div
                key={prog.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.05 }}
                className="bg-slate-900/85 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-xl shadow-blue-950/30 flex flex-col justify-between hover:border-blue-500/40 transition-all group"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-14 h-14 rounded-2xl bg-blue-600/20 text-blue-400 flex items-center justify-center border border-blue-500/30 group-hover:scale-110 transition-transform">
                      <IconComponent className="w-7 h-7" />
                    </div>
                    <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                      {prog.code}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold text-blue-400 uppercase tracking-wider mb-1">
                      <span>{prog.degree}</span>
                      <span className="text-slate-400 font-mono">Duration: {prog.duration}</span>
                    </div>
                    <h3 className="text-xl font-bold text-white mt-1">{prog.name}</h3>
                  </div>

                  <p className="text-slate-300 text-sm leading-relaxed">
                    {prog.description}
                  </p>

                  <div className="pt-2">
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Key Learning Areas:</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {prog.learningAreas.map((area, i) => (
                        <span key={i} className="text-xs px-2.5 py-1 rounded-lg bg-white/5 text-slate-300 border border-white/10">
                          {area}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-8 mt-6 border-t border-slate-800">
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-blue-400 hover:text-blue-300 transition-colors group-hover:translate-x-1 transform duration-200"
                  >
                    <span>Apply via Portal</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ProgramsPage;
