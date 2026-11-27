import React, { useState, useRef } from 'react';
import { motion, useScroll, useMotionValueEvent } from 'framer-motion';
import { processSteps } from '../data/process';
import { Search, Compass, Hammer, ShieldCheck, Rocket, ArrowRight, GitPullRequest } from 'lucide-react';

const icons = [Search, Compass, Hammer, ShieldCheck, Rocket];

export default function Process() {
  const sectionRef = useRef(null);
  const [activeStep, setActiveStep] = useState(0);
  const [hoveredStep, setHoveredStep] = useState(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 65%', 'end 35%'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const total = processSteps.length;
    const stepIndex = Math.min(Math.max(Math.floor(latest * total), 0), total - 1);
    setActiveStep(stepIndex);
  });

  const currentActive = hoveredStep !== null ? hoveredStep : activeStep;

  return (
    <section
      id="process"
      ref={sectionRef}
      className="py-24 relative bg-zinc-50 border-t border-zinc-200 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-zinc-200 text-zinc-700 text-xs font-mono font-semibold uppercase tracking-wider mb-4 shadow-2xs">
            <GitPullRequest className="w-3.5 h-3.5 text-zinc-900" />
            <span>Workflow & Methodology</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-zinc-900 tracking-tight mb-4">
            How I turn ideas into{' '}
            <span className="text-gradient-accent">working software.</span>
          </h2>
          <p className="text-zinc-600 text-base max-w-xl">
            A structured 5-stage development pipeline ensuring high quality, reliable databases, and intuitive UI on every project.
          </p>
        </div>

        {/* Process Steps */}
        <div className="flex flex-col md:flex-row items-stretch gap-3 md:gap-1.5 lg:gap-2.5">
          {processSteps.map((step, idx) => {
            const StepIcon = icons[idx] || Search;
            const isLast = idx === processSteps.length - 1;
            const isActive = currentActive === idx;
            const isPassed = currentActive > idx;

            return (
              <div
                key={idx}
                className="flex flex-col md:flex-row items-stretch flex-1 relative"
                onMouseEnter={() => setHoveredStep(idx)}
                onMouseLeave={() => setHoveredStep(null)}
                onClick={() => setActiveStep(idx)}
              >
                <motion.div
                  animate={{ y: isActive ? -6 : 0 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className={`flex-1 p-6 rounded-2xl transition-all duration-300 flex flex-col cursor-pointer relative ${
                    isActive
                      ? 'bg-white border-2 border-zinc-900 shadow-lg shadow-zinc-200/80 z-20'
                      : isPassed
                        ? 'bg-white border border-zinc-300'
                        : 'bg-white/70 border border-zinc-200 hover:bg-white hover:border-zinc-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-5">
                    <span
                      className={`text-3xl font-black font-mono transition-colors duration-300 ${
                        isActive ? 'text-zinc-900' : isPassed ? 'text-zinc-600' : 'text-zinc-300'
                      }`}
                    >
                      {step.step}
                    </span>

                    <div
                      className={`p-2.5 rounded-xl border transition-all duration-300 ${
                        isActive
                          ? 'bg-zinc-900 border-zinc-900 text-white scale-105'
                          : 'bg-zinc-100 border-zinc-200 text-zinc-600'
                      }`}
                    >
                      <StepIcon className="w-5 h-5" />
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-zinc-900 mb-1">{step.name}</h3>
                  <p className="text-[11px] font-mono mb-3 font-semibold text-zinc-500">{step.title}</p>
                  <p className="text-xs leading-relaxed flex-1 text-zinc-600">{step.description}</p>

                  <div className="mt-4 pt-3 border-t border-zinc-200 flex items-center justify-between">
                    <span className={`text-[10px] font-mono uppercase tracking-wider ${isActive ? 'text-zinc-900 font-bold' : 'text-zinc-400'}`}>
                      Stage {idx + 1} of {processSteps.length}
                    </span>

                    <div className="flex gap-1">
                      {processSteps.map((_, pIdx) => (
                        <div
                          key={pIdx}
                          className={`h-1 w-3.5 rounded-full transition-all duration-300 ${
                            pIdx <= idx ? (isActive ? 'bg-zinc-900' : 'bg-zinc-400') : 'bg-zinc-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>

                {!isLast && (
                  <div className="hidden md:flex items-center justify-center px-1.5 shrink-0 z-10">
                    <ArrowRight
                      className={`w-4 h-4 transition-colors duration-300 ${
                        isPassed || isActive ? 'text-zinc-900' : 'text-zinc-300'
                      }`}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
