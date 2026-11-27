import React, { useRef, useState } from 'react';
import { Cpu } from 'lucide-react';
import { skillsData } from '../data/skills';

function buildSeamlessLane(skills) {
  if (!skills || skills.length === 0) return [];
  const base = skills.map((skill) => ({
    name: skill.name.toUpperCase(),
    originalName: skill.name,
    level: skill.level,
    description: skill.description,
  }));
  // Repeat enough times so short categories (e.g. 3 items) still fill wide screens seamlessly
  const repeatCount = Math.max(2, Math.ceil(8 / base.length));
  const half = Array.from({ length: repeatCount }, () => base).flat();
  return [...half, ...half];
}

export default function Skills({ skills: propSkills }) {
  const [mouseShift, setMouseShift] = useState(0);
  const marqueeContainerRef = useRef(null);

  const categories = propSkills && propSkills.length > 0 ? propSkills : skillsData;

  const handleMouseMove = (e) => {
    if (!marqueeContainerRef.current) return;
    const rect = marqueeContainerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percent = (x / rect.width - 0.5) * 2;
    setMouseShift(percent * 28);
  };

  return (
    <section id="skills" className="py-24 sm:py-32 relative bg-zinc-50 border-t border-zinc-200 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 mb-12">
        <div className="flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-zinc-200 text-zinc-700 text-xs font-mono font-semibold uppercase tracking-wider mb-4 shadow-2xs">
            <Cpu className="w-3.5 h-3.5 text-zinc-900" />
            <span>Technical Arsenal</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-zinc-900 tracking-tight mb-4">
            Technologies & tools <span className="text-gradient-accent">I work with.</span>
          </h2>
          <p className="text-zinc-600 text-base max-w-2xl">
            Separated by stack layer — hover over any technology below to inspect proficiency level.
          </p>
        </div>
      </div>

      {/* Category-Separated Marquee Lanes */}
      <div
        ref={marqueeContainerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setMouseShift(0)}
        style={{
          transform: `translateX(${mouseShift}px)`,
          transition: 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="w-full relative space-y-6 sm:space-y-8 overflow-hidden select-none cursor-default"
      >
        {categories.map((group, gIdx) => {
          const laneItems = buildSeamlessLane(group.skills);
          if (laneItems.length === 0) return null;
          const driftClass = gIdx % 2 === 0 ? 'animate-drift-left' : 'animate-drift-right';

          return (
            <div key={group.category} className="group space-y-1">
              {/* Category Label */}
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
                <span className="text-[11px] font-mono font-semibold uppercase tracking-[0.2em] text-zinc-500">
                  {group.category}
                </span>
                <span className="text-[11px] font-mono text-zinc-400">
                  {group.skills.length} {group.skills.length === 1 ? 'skill' : 'skills'}
                </span>
              </div>

              {/* Marquee Lane */}
              <div className="py-2 sm:py-3 overflow-hidden mask-edges-fade flex items-center">
                <div className={`${driftClass} group-hover-pause flex items-center whitespace-nowrap`}>
                  {laneItems.map((skill, idx) => (
                    <div
                      key={`${group.category}-${skill.name}-${idx}`}
                      className="group/word relative inline-flex items-center cursor-pointer transition-transform duration-300 hover:scale-105"
                    >
                      <span className="font-editorial-serif text-4xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tight text-stroke-brutalist transition-all duration-300 px-3 sm:px-5">
                        {skill.name}
                      </span>

                      <span className="text-zinc-300 text-2xl sm:text-3xl md:text-4xl mx-3 sm:mx-6 select-none transition-colors duration-300 group-hover/word:text-zinc-900">
                        •
                      </span>

                      <div className="absolute -top-9 left-1/2 -translate-x-1/2 px-3 py-1 rounded-md bg-zinc-900 text-[10px] sm:text-xs font-mono uppercase tracking-wider text-zinc-300 opacity-0 pointer-events-none group-hover/word:opacity-100 transition-all duration-200 shadow-lg whitespace-nowrap z-30 flex items-center gap-2">
                        <span>{group.category}</span>
                        <span className="text-zinc-500">•</span>
                        <span className="text-white font-semibold">{skill.level}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
