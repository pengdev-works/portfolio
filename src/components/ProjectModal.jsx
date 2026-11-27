import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink, Github, CheckCircle2, AlertCircle, Cpu, Award, Layers, Target, ShieldCheck } from 'lucide-react';

export default function ProjectModal({ project, onClose }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'auto';
    };
  }, [onClose]);

  if (!project) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-8 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-zinc-950/50 backdrop-blur-sm"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 16 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          className="relative w-full max-w-4xl max-h-[90vh] bg-white border border-zinc-200 rounded-2xl shadow-2xl overflow-y-auto z-10 font-sans"
        >
          {/* Top Banner Image */}
          <div className="relative h-56 sm:h-72 w-full overflow-hidden bg-zinc-900 border-b border-zinc-200">
            <img
              src={project.image}
              alt={project.title}
              className="w-full h-full object-cover opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/35 to-transparent" />

            {project.category && (
              <div className="absolute top-4 left-4 z-10">
                <span className="px-3 py-1 rounded-full bg-white/90 border border-zinc-200 text-zinc-900 font-mono text-xs font-semibold">
                  {project.category}
                </span>
              </div>
            )}

            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/90 text-zinc-700 hover:text-zinc-900 border border-zinc-200 transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="absolute bottom-4 left-5 right-5 z-10">
              <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                {project.title}
              </h2>
              {project.subtitle && (
                <p className="text-sm sm:text-base text-zinc-200 font-medium mt-1">
                  {project.subtitle}
                </p>
              )}
            </div>
          </div>

          {/* Modal Body */}
          <div className="p-6 sm:p-8 space-y-8">
            {/* Tech Stack & Action Links */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-zinc-200">
              <div className="flex flex-wrap gap-2">
                {(project.technologies || []).map((tech, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-md bg-zinc-100 border border-zinc-200 text-xs font-mono text-zinc-700"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-3">
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-900 text-xs font-semibold border border-zinc-200 transition-colors"
                  >
                    <Github className="w-4 h-4" />
                    <span>Repository</span>
                  </a>
                )}
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors shadow-xs"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Live Demo</span>
                  </a>
                )}
              </div>
            </div>

            {/* Overview */}
            {(project.overview || project.shortDescription) && (
              <div>
                <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-500 font-bold mb-2 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-zinc-900" />
                  <span>Project Overview</span>
                </h3>
                <p className="text-zinc-700 text-sm sm:text-base leading-relaxed">
                  {project.overview || project.shortDescription}
                </p>
              </div>
            )}

            {/* Problem & Solution */}
            {(project.problem || project.solution) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {project.problem && (
                  <div className="p-5 rounded-xl bg-zinc-50 border border-zinc-200">
                    <h4 className="text-sm font-bold text-zinc-900 mb-2 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-zinc-600" />
                      <span>The Problem</span>
                    </h4>
                    <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                      {project.problem}
                    </p>
                  </div>
                )}

                {project.solution && (
                  <div className="p-5 rounded-xl bg-zinc-50 border border-zinc-200">
                    <h4 className="text-sm font-bold text-zinc-900 mb-2 flex items-center gap-2">
                      <Target className="w-4 h-4 text-zinc-900" />
                      <span>The Solution</span>
                    </h4>
                    <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                      {project.solution}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Key Features */}
            {project.keyFeatures && project.keyFeatures.length > 0 && (
              <div>
                <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-500 font-bold mb-3 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-zinc-900" />
                  <span>Key Features & Modules</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {project.keyFeatures.map((feature, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2.5 p-3 rounded-lg bg-zinc-50 border border-zinc-200 text-xs text-zinc-700"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-zinc-900 mt-1.5 flex-shrink-0" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Role & Challenges */}
            {(project.roleDetails || (project.challenges && project.challenges.length > 0)) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-zinc-200">
                {project.roleDetails && (
                  <div>
                    <h4 className="text-xs font-mono uppercase tracking-wider text-zinc-500 font-bold mb-2 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-zinc-900" />
                      <span>My Role ({project.role})</span>
                    </h4>
                    <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                      {project.roleDetails}
                    </p>
                  </div>
                )}

                {project.challenges && project.challenges.length > 0 && (
                  <div>
                    <h4 className="text-xs font-mono uppercase tracking-wider text-zinc-500 font-bold mb-2 flex items-center gap-2">
                      <Cpu className="w-4 h-4 text-zinc-900" />
                      <span>Technical Challenges</span>
                    </h4>
                    <ul className="space-y-1.5 text-xs text-zinc-600">
                      {project.challenges.map((c, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-zinc-900 font-mono">•</span>
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Outcome */}
            {project.outcome && (
              <div className="p-4 rounded-xl bg-zinc-100 border border-zinc-200 flex items-start gap-3">
                <Award className="w-5 h-5 text-zinc-900 flex-shrink-0 mt-0.5" />
                <div>
                  <h5 className="text-xs font-mono font-bold text-zinc-900 uppercase tracking-wider mb-0.5">
                    Achieved Outcome
                  </h5>
                  <p className="text-xs sm:text-sm text-zinc-700">{project.outcome}</p>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
