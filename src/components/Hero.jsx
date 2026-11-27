import React from 'react';
import { motion } from 'framer-motion';
import { FolderKanban, Mail, FileText } from 'lucide-react';
import profileImg from '../assets/images/profile-nobg.png';
import { PhilippinesFlagIcon } from './SvgIcons';

function SubtleAmbientBackdrop() {
  return (
    <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
      <div
        className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[420px] rounded-full opacity-50 blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(161, 161, 170, 0.16) 0%, transparent 70%)',
        }}
      />
      <div
        className="absolute bottom-0 right-1/4 w-[500px] h-[300px] rounded-full opacity-40 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(113, 113, 122, 0.12) 0%, transparent 70%)',
        }}
      />
    </div>
  );
}

export default function Hero({ profile, onOpenResume }) {
  const fullName = profile?.fullName || 'Jhon Christopher Paragas';
  const shortName = profile?.shortName || 'Jhon Christopher';
  const availability = profile?.availabilityText || 'Available for projects • La Paz, Abra, PH';
  const stack = profile?.coreStack || ['React', 'Node.js', 'Express', 'PostgreSQL', 'Tailwind CSS', 'Vercel'];

  return (
    <section
      id="home"
      className="relative pt-28 pb-16 md:pt-36 md:pb-24 overflow-hidden bg-white"
    >
      <SubtleAmbientBackdrop />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">

          {/* ── Left: Hero Copy ── */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col items-start order-2 lg:order-1"
          >
            {/* Availability pill */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.45 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-700 text-xs font-mono font-medium mb-6"
            >
              <span>{availability}</span>
              <PhilippinesFlagIcon className="w-4 h-3 rounded-[2px] flex-shrink-0" />
            </motion.div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-zinc-900 tracking-tight leading-[1.08] mb-5">
              {profile?.heroHeadlinePrefix || 'Building digital experiences that'}{' '}
              <span className="text-gradient-accent">
                {profile?.heroHeadlineHighlight || 'solve real problems.'}
              </span>
            </h1>

            {/* Description */}
            <p className="text-base sm:text-lg text-zinc-600 leading-relaxed max-w-lg mb-8">
              {profile?.heroDescription || (
                <>
                  I'm <strong className="text-zinc-900 font-semibold">{fullName}</strong>, a full-stack developer building modern web applications, integrated tourism platforms (ABRAVENTURE), and practical digital solutions.
                </>
              )}
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3 mb-10">
              <motion.a
                href="#projects"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-sm sm:text-base transition-colors shadow-sm"
              >
                <FolderKanban className="w-4 h-4" />
                <span>View My Work</span>
              </motion.a>

              <motion.button
                type="button"
                onClick={onOpenResume}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white hover:bg-zinc-50 text-zinc-900 font-semibold text-sm sm:text-base border border-zinc-300 hover:border-zinc-400 transition-all cursor-pointer"
              >
                <FileText className="w-4 h-4 text-zinc-600" />
                <span>View Resume</span>
              </motion.button>

              <motion.a
                href="#contact"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-zinc-100 hover:bg-zinc-200/80 text-zinc-800 font-semibold text-sm sm:text-base border border-zinc-200 transition-all"
              >
                <Mail className="w-4 h-4 text-zinc-600" />
                <span>Let's Connect</span>
              </motion.a>
            </div>

            {/* Core Stack */}
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono pt-5 border-t border-zinc-200 w-full max-w-lg">
              <span className="text-zinc-500 font-semibold">Core Stack:</span>
              <div className="flex flex-wrap gap-1.5 text-zinc-700">
                {stack.map((tech) => (
                  <span
                    key={tech}
                    className="px-2.5 py-1 rounded-md bg-zinc-100 border border-zinc-200 hover:border-zinc-400 hover:text-zinc-900 transition-colors cursor-default"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>

          {/* ── Right: Profile Photo ── */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex justify-center lg:justify-end items-end order-1 lg:order-2"
          >
            {/* Shared relative wrapper so rings and photo share the exact same center */}
            <div className="relative flex items-center justify-center">
              {/* Subtle Architectural Rings */}
              <div
                aria-hidden="true"
                className="w-72 h-72 sm:w-80 sm:h-80 lg:w-[370px] lg:h-[370px] rounded-full border border-zinc-200 hero-photo-ring"
              />
              <div
                aria-hidden="true"
                className="w-56 h-56 sm:w-64 sm:h-64 lg:w-[290px] lg:h-[290px] rounded-full border border-zinc-200/80 hero-photo-ring-2"
              />

              {/* Photo Container with Gentle Float */}
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="relative z-10"
              >
                <img
                  src={profileImg}
                  alt={`${fullName} — Full-Stack Developer`}
                  className="hero-profile-photo w-64 sm:w-72 lg:w-[330px] xl:w-[360px] object-contain object-bottom select-none"
                  draggable="false"
                />

                {/* Floating Name Badge */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.55, duration: 0.4 }}
                  className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 rounded-xl bg-white/95 border border-zinc-200 backdrop-blur-sm shadow-md whitespace-nowrap"
                >
                  <span className="text-xs font-mono text-zinc-800 font-semibold">
                    {shortName} · Full-Stack Dev
                  </span>
                </motion.div>
              </motion.div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
