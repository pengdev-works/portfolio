import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { TechIcon } from './TechIcons';

export default function ProjectCard({ project, index = 0, onSelect }) {
  const cardRef = useRef(null);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false });

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [6, -6]), {
    stiffness: 260,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-6, 6]), {
    stiffness: 260,
    damping: 22,
  });

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    mouseX.set(px - 0.5);
    mouseY.set(py - 0.5);
    setSpotlight({ x: px * 100, y: py * 100, active: true });
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setSpotlight((prev) => ({ ...prev, active: false }));
  };

  return (
    <motion.div
      className="h-full"
      style={{ perspective: 900 }}
      initial={{ opacity: 0, y: 28, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{
        duration: 0.5,
        delay: index * 0.09,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      <motion.button
        ref={cardRef}
        type="button"
        onClick={() => onSelect(project)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        whileHover={{ y: -8 }}
        whileTap={{ scale: 0.985 }}
        className="project-card-surface group relative text-left w-full h-full rounded-2xl bg-white border border-zinc-200 shadow-sm shadow-zinc-200/70 hover:border-zinc-400 flex flex-col overflow-hidden cursor-pointer focus:outline-none"
      >
        {/* Cursor-Following Spotlight Sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
          style={{
            opacity: spotlight.active ? 1 : 0,
            background: `radial-gradient(380px circle at ${spotlight.x}% ${spotlight.y}%, var(--card-spotlight), transparent 68%)`,
          }}
        />

        {/* Card Image */}
        <div className="relative h-52 sm:h-56 w-full overflow-hidden bg-zinc-100 border-b border-zinc-100">
          <img
            src={project.image}
            alt={project.title}
            className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
            onError={(e) => {
              e.target.src =
                'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1200&auto=format&fit=crop';
            }}
          />

          {/* Hover Open Arrow Indicator */}
          <div className="absolute top-3 right-3 z-10 p-2 rounded-full bg-zinc-900 text-white border border-zinc-800 shadow-md opacity-0 translate-y-1 -translate-x-1 group-hover:opacity-100 group-hover:translate-y-0 group-hover:translate-x-0 transition-all duration-300">
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>

        {/* Title & Tech Stack */}
        <div className="p-6 flex-1 flex flex-col justify-between gap-4 w-full relative z-10">
          <h3 className="text-lg sm:text-xl font-bold text-zinc-900 group-hover:translate-x-0.5 transition-transform duration-300">
            {project.title}
          </h3>

          <div className="flex flex-wrap items-center gap-2">
            {(project.technologies || []).map((tech, idx) => (
              <div
                key={idx}
                title={tech}
                className="relative group/tech p-1.5 rounded-lg bg-zinc-100 border border-zinc-200 hover:border-zinc-400 transition-all duration-200"
              >
                <TechIcon name={tech} className="w-5 h-5" />
                <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-zinc-900 text-white text-[10px] font-mono whitespace-nowrap opacity-0 group-hover/tech:opacity-100 transition-opacity shadow-sm z-30">
                  {tech}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Animated Bottom Hairline Accent */}
        <div className="h-[3px] w-full bg-zinc-900 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out" />
      </motion.button>
    </motion.div>
  );
}
