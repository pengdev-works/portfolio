import React from 'react';
import { motion } from 'framer-motion';
import { journeyData } from '../data/journey';
import { Calendar, CheckCircle2, Milestone } from 'lucide-react';

export default function Timeline() {
  return (
    <section id="journey" className="py-24 relative bg-white border-t border-zinc-200">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-700 text-xs font-mono font-semibold uppercase tracking-wider mb-4">
            <Milestone className="w-3.5 h-3.5 text-zinc-900" />
            <span>Developer Journey</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-zinc-900 tracking-tight mb-4">
            Growth, milestones & <span className="text-gradient-accent">evolution.</span>
          </h2>
          <p className="text-zinc-600 text-base max-w-xl">
            A chronological timeline of learning fundamentals, building complex systems, and engineering full-stack applications.
          </p>
        </div>

        {/* Vertical Timeline */}
        <div className="relative border-l-2 border-zinc-200 ml-4 sm:ml-32 space-y-10 pl-6 sm:pl-10">
          {journeyData.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.12 }}
              className="relative group"
            >
              {/* Year Badge */}
              <div className="sm:absolute sm:-left-[168px] sm:top-1.5 mb-3 sm:mb-0">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-zinc-100 border border-zinc-200 text-zinc-900 font-mono font-bold text-sm">
                  <Calendar className="w-3.5 h-3.5 text-zinc-600" />
                  <span>{item.year}</span>
                </span>
              </div>

              {/* Timeline Dot */}
              <div className="absolute -left-[33px] sm:-left-[49px] top-2 w-4 h-4 rounded-full bg-white border-2 border-zinc-900 group-hover:bg-zinc-900 transition-colors shadow-xs" />

              {/* Milestone Card */}
              <div className="p-6 rounded-2xl bg-zinc-50 border border-zinc-200 group-hover:border-zinc-400 transition-all shadow-2xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-3">
                  <div>
                    <h3 className="text-xl font-bold text-zinc-900">{item.title}</h3>
                    <p className="text-xs font-mono text-zinc-600 mt-0.5">{item.subtitle}</p>
                  </div>
                  <span className="text-[10px] font-mono font-semibold px-2.5 py-1 rounded bg-white border border-zinc-200 text-zinc-600 uppercase">
                    {item.status}
                  </span>
                </div>

                <p className="text-sm text-zinc-600 leading-relaxed">{item.description}</p>

                <div className="space-y-2 pt-1">
                  {item.highlights.map((highlight, hIdx) => (
                    <div key={hIdx} className="flex items-start gap-2.5 text-xs text-zinc-700">
                      <CheckCircle2 className="w-4 h-4 text-zinc-900 flex-shrink-0 mt-0.5" />
                      <span>{highlight}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
