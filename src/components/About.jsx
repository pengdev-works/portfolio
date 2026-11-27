import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Code, Terminal, Layers, Zap, MapPin, FolderKanban, Cpu, Calendar, Network, FileText } from 'lucide-react';
import profileImg from '../assets/images/profile.jpg';
import { PhilippinesFlagIcon } from './SvgIcons';

function AnimatedCounter({ target, suffix = '', duration = 1400 }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const end = parseInt(target, 10);
    if (!end || start === end) return;
    const stepTime = Math.max(Math.floor(duration / end), 25);
    const timer = setInterval(() => {
      start += 1;
      setCount(start);
      if (start >= end) clearInterval(timer);
    }, stepTime);
    return () => clearInterval(timer);
  }, [inView, target, duration]);

  return (
    <span ref={ref}>
      {count}{suffix}
    </span>
  );
}

const defaultStats = [
  { label: 'Projects & Systems', value: 10, suffix: '+', subtext: 'Web & Integrated Platforms', icon: FolderKanban },
  { label: 'Technologies', value: 15, suffix: '+', subtext: 'React, Node, DBs & Tooling', icon: Cpu },
  { label: 'Years Coding', value: 3, suffix: '+', subtext: 'Engineering Journey (2024–2026)', icon: Calendar },
  { label: 'Systems Architected', value: 5, suffix: '+', subtext: 'Databases & Logic Engines', icon: Network },
];

const corePillars = [
  {
    title: 'Practical Systems',
    description: 'Building production software that solves tangible problems for local government units, businesses, and academic departments.',
    icon: Terminal,
  },
  {
    title: 'Clean Architecture',
    description: 'Writing maintainable, modular JavaScript & React code with well-structured relational PostgreSQL and MySQL schemas.',
    icon: Layers,
  },
  {
    title: 'User-Centric UX',
    description: 'Crafting responsive, high-contrast interfaces that are effortless to navigate across mobile and desktop devices.',
    icon: Zap,
  },
];

export default function About({ about, profile, onOpenResume }) {
  const fullName = profile?.fullName || 'Jhon Christopher Paragas';
  const handle = profile?.handle || '@pengzzz';
  const role = profile?.role || 'Full-Stack Developer & System Builder';
  const location = profile?.location || 'Poblacion, La Paz, Abra, Philippines';
  const statsList = (about?.stats || defaultStats).map((s, idx) => ({
    ...s,
    icon: defaultStats[idx]?.icon || FolderKanban,
  }));

  return (
    <section id="about" className="py-24 relative bg-zinc-50 border-t border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-zinc-200 text-zinc-700 text-xs font-mono font-semibold uppercase tracking-wider mb-4 shadow-2xs">
            <Code className="w-3.5 h-3.5 text-zinc-900" />
            <span>About The Engineer</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-zinc-900 tracking-tight mb-4">
            {about?.sectionHeadlinePrefix || 'Turning complex requirements into'}{' '}
            <span className="text-gradient-accent">{about?.sectionHeadlineHighlight || 'functional software.'}</span>
          </h2>
          <p className="text-zinc-600 text-base max-w-2xl">
            {about?.sectionSubtitle || 'Full-stack developer focused on building reliable, scalable web applications and practical management systems.'}
          </p>
        </div>

        {/* Profile & Story Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-20">

          {/* Profile Picture Card */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5 flex flex-col items-center lg:items-start"
          >
            <div className="relative group w-64 h-64 sm:w-72 sm:h-72 rounded-2xl p-1.5 bg-white border border-zinc-200 shadow-lg shadow-zinc-200/70">
              <div className="w-full h-full rounded-[12px] overflow-hidden bg-zinc-100 relative">
                <img
                  src={profileImg}
                  alt={`${fullName} — Full-Stack Developer`}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
              </div>
            </div>

            {/* Profile Meta Info */}
            <div className="mt-5 space-y-2 text-center lg:text-left">
              <h3 className="text-xl font-bold text-zinc-900 tracking-tight">{fullName}</h3>
              <p className="text-xs font-mono text-zinc-600 font-semibold">
                {handle} · {role}
              </p>
              <div className="flex items-center justify-center lg:justify-start gap-2 text-xs font-mono text-zinc-500">
                <MapPin className="w-3.5 h-3.5 text-zinc-800 flex-shrink-0" />
                <span>{location}</span>
                <PhilippinesFlagIcon className="w-4 h-3 rounded-[2px] flex-shrink-0" />
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={onOpenResume}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-zinc-100 text-zinc-900 border border-zinc-300 text-xs font-semibold transition-all shadow-2xs cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-zinc-700" />
                  <span>View Full Resume</span>
                </button>
              </div>
            </div>
          </motion.div>

          {/* Main Story & Core Pillars */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7 space-y-5 text-zinc-600 text-base leading-relaxed"
          >
            <p className="font-semibold text-zinc-900 text-xl leading-snug">
              {about?.leadParagraph || `I'm ${fullName}, a Filipino student full-stack developer with a passion for engineering integrated web applications, custom management systems, and practical digital solutions.`}
            </p>

            <p className="text-sm sm:text-base">
              {about?.paragraph2 || 'My craft sits at the intersection of robust software architecture and intuitive frontend design. Rather than creating static landing pages, I focus on full-stack application development—connecting responsive React interfaces with Node.js/Express REST APIs, authentication pipelines, and optimized PostgreSQL/MySQL relational databases.'}
            </p>

            <p className="text-sm sm:text-base">
              {about?.paragraph3 || 'My development journey spans a continuous progression: from mastering programming fundamentals and web applications in 2024, to engineering complex management systems with automated logic in 2025, and focusing on full-stack architecture, cloud databases, deployment, and capstone platforms like ABRAVENTURE in 2026.'}
            </p>

            {/* Quoted Statement */}
            <div className="relative p-5 rounded-xl bg-white border border-zinc-200 border-l-4 border-l-zinc-900 shadow-2xs my-6">
              <p className="text-zinc-700 font-mono text-sm italic leading-relaxed">
                "{about?.quote || 'I enjoy turning ideas into functional systems. From tourism platforms like ABRAVENTURE to management systems, I focus on building applications that are useful, scalable, and easy to use.'}"
              </p>
            </div>

            {/* Core Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              {corePillars.map((pillar, idx) => {
                const Icon = pillar.icon;
                return (
                  <motion.div
                    key={idx}
                    whileHover={{ y: -3 }}
                    className="p-4 rounded-xl bg-white border border-zinc-200 hover:border-zinc-400 transition-all group shadow-2xs"
                  >
                    <div className="p-2 rounded-lg bg-zinc-100 text-zinc-800 border border-zinc-200 w-fit mb-2.5 group-hover:bg-zinc-900 group-hover:text-white transition-all">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h4 className="text-xs font-bold text-zinc-900 mb-1">{pillar.title}</h4>
                    <p className="text-[11px] text-zinc-500 leading-normal">{pillar.description}</p>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 pt-10 border-t border-zinc-200">
          {statsList.map((stat, idx) => {
            const StatIcon = stat.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                whileHover={{ y: -3 }}
                className="p-6 rounded-2xl bg-white border border-zinc-200 hover:border-zinc-400 hover:shadow-md transition-all duration-300 group flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2 rounded-lg bg-zinc-100 text-zinc-800 border border-zinc-200 group-hover:bg-zinc-900 group-hover:text-white transition-all">
                    <StatIcon className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest font-semibold">
                    Verified
                  </span>
                </div>

                <div className="text-3xl sm:text-4xl lg:text-5xl font-black text-zinc-900 font-mono mb-2">
                  <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                </div>

                <div>
                  <div className="text-sm font-bold text-zinc-900 mb-1">{stat.label}</div>
                  <div className="text-xs font-mono text-zinc-500">{stat.subtext}</div>
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
